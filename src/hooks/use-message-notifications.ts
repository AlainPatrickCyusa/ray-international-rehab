import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/**
 * Message notifications for the staff messaging center.
 * "Read" status is remembered per person in this browser (no database change needed).
 * Threads: "team" = whole-team room, otherwise the id of the person you chat privately with.
 */
type Row = { id: string; created_at: string; sender_id: string; recipient_id: string | null };
type Seen = Record<string, string>;

const EVENT = "sm-msg-seen";
const storeKey = (uid: string) => `sm-msg-seen:${uid}`;
let activeThread: string | null = null;

export const setActiveThread = (thread: string | null) => { activeThread = thread; };

function readSeen(uid: string): Seen {
  try {
    const raw = localStorage.getItem(storeKey(uid));
    if (raw) return JSON.parse(raw) as Seen;
    // First visit on this device: everything already there counts as read.
    const fresh: Seen = { __init: new Date().toISOString() };
    localStorage.setItem(storeKey(uid), JSON.stringify(fresh));
    return fresh;
  } catch { return { __init: new Date(0).toISOString() }; }
}

export function markThreadRead(uid: string, thread: string) {
  try {
    const seen = readSeen(uid);
    seen[thread] = new Date().toISOString();
    localStorage.setItem(storeKey(uid), JSON.stringify(seen));
  } catch { /* storage may be disabled */ }
  window.dispatchEvent(new Event(EVENT));
}

const threadOf = (m: { sender_id: string; recipient_id: string | null }) => (m.recipient_id === null ? "team" : m.sender_id);

/** Unread counts for the badge in the sidebar and the conversation list. */
export function useUnreadMessages(uid: string | undefined, enabled = true) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    window.addEventListener(EVENT, bump);
    window.addEventListener("storage", bump);
    return () => { window.removeEventListener(EVENT, bump); window.removeEventListener("storage", bump); };
  }, []);
  const { data: rows = [] } = useQuery({
    queryKey: ["unread-messages", uid],
    enabled: !!uid && enabled,
    queryFn: async () =>
      ((await supabase.from("staff_messages").select("id, created_at, sender_id, recipient_id").neq("sender_id", uid!).order("created_at", { ascending: false }).limit(500)).data ?? []) as Row[],
  });
  return useMemo(() => {
    const byThread: Record<string, number> = {};
    if (!uid) return { total: 0, byThread };
    const seen = readSeen(uid);
    for (const m of rows) {
      if (m.recipient_id !== null && m.recipient_id !== uid) continue; // not addressed to me
      const t = threadOf(m);
      if (m.created_at > (seen[t] ?? seen["__init"] ?? "")) byThread[t] = (byThread[t] ?? 0) + 1;
    }
    return { total: Object.values(byThread).reduce((a, b) => a + b, 0), byThread };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, uid, tick]);
}

export function desktopAlertsState(): "on" | "off" | "blocked" | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission === "granted" ? "on" : Notification.permission === "denied" ? "blocked" : "off";
}

export async function enableDesktopAlerts() {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.requestPermission();
}

/** Listens for new messages while the portal is open: pop-up, optional desktop alert, live badge. */
export function useMessageAlerts(uid: string | undefined, enabled: boolean, labels: { title: string; open: string; team: string }, onOpen: () => void) {
  const qc = useQueryClient();
  const { title, open, team } = labels;
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  useEffect(() => {
    if (!uid || !enabled) return;
    const ch = supabase
      .channel(`message-alerts-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "staff_messages" }, async (payload) => {
        const m = payload.new as Row & { body: string };
        if (m.sender_id === uid) return;
        if (m.recipient_id !== null && m.recipient_id !== uid) return;
        const thread = threadOf(m);
        const watching = activeThread === thread && document.visibilityState === "visible";
        if (watching) { markThreadRead(uid, thread); }
        qc.invalidateQueries({ queryKey: ["unread-messages", uid] });
        if (watching) return;
        const { data: p } = await supabase.from("profiles").select("full_name, email").eq("id", m.sender_id).maybeSingle();
        const who = p?.full_name || p?.email || title;
        const preview = m.body.length > 90 ? `${m.body.slice(0, 90)}…` : m.body;
        const where = m.recipient_id === null ? ` (${team})` : "";
        toast(`${who}${where}`, { description: preview, action: { label: open, onClick: () => openRef.current() }, duration: 8000 });
        if (desktopAlertsState() === "on" && document.visibilityState !== "visible") {
          try { new Notification(`${who}${where}`, { body: preview, tag: `sm-${thread}` }); } catch { /* some browsers block this */ }
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [uid, enabled, qc, title, open, team]);
}
