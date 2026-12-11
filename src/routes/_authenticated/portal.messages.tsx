import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Send, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { desktopAlertsState, enableDesktopAlerts, markThreadRead, setActiveThread, useUnreadMessages } from "@/hooks/use-message-notifications";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/portal/messages")({
  head: () => ({
    meta: [
      { title: "Staff Messages | Ray International Rehab" },
      { name: "description", content: "Secure messaging between clinic staff." },
      { property: "og:title", content: "Staff Messages | Ray International Rehab" },
      { property: "og:description", content: "Secure staff messaging." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MessagesPage,
});

type Msg = { id: string; created_at: string; sender_id: string; recipient_id: string | null; body: string };

function MessagesPage() {
  const { t } = useLanguage();
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [peer, setPeer] = useState<string | null>(null); // null = team room
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const unread = useUnreadMessages(user?.id);
  const [alerts, setAlerts] = useState<ReturnType<typeof desktopAlertsState>>("unsupported");
  useEffect(() => { setAlerts(desktopAlertsState()); }, []);

  const { data: staff = [] } = useQuery({
    queryKey: ["staff-directory"],
    queryFn: async () => (await supabase.from("profiles").select("id, full_name, email, job_title").order("full_name")).data ?? [],
  });
  const { data: messages = [] } = useQuery({
    queryKey: ["staff-messages"],
    queryFn: async () => ((await supabase.from("staff_messages").select("*").order("created_at").limit(1000)).data ?? []) as Msg[],
  });

  useEffect(() => {
    const ch = supabase.channel(`staff-messages-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "staff_messages" }, () => qc.invalidateQueries({ queryKey: ["staff-messages"] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const name = (id: string) => { const p = staff.find((s) => s.id === id); return p?.full_name || p?.email || t("Staff member"); };
  const thread = messages.filter((m) => peer === null
    ? m.recipient_id === null
    : (m.sender_id === user?.id && m.recipient_id === peer) || (m.sender_id === peer && m.recipient_id === user?.id));

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [thread.length, peer]);

  // Opening a conversation (or receiving a message in it while it is open) marks it as read.
  const threadId = peer ?? "team";
  useEffect(() => {
    setActiveThread(threadId);
    if (user) markThreadRead(user.id, threadId);
    return () => setActiveThread(null);
  }, [threadId, user]);
  useEffect(() => { if (user && thread.length) markThreadRead(user.id, threadId); }, [thread.length, threadId, user]);

  const send = async () => {
    const body = text.trim();
    if (!body || !user) return;
    if (body.length > 4000) { toast.error(t("Message is too long")); return; }
    const { error } = await supabase.from("staff_messages").insert({ body, recipient_id: peer, sender_id: user.id });
    if (error) { toast.error(error.message); return; }
    setText("");
    qc.invalidateQueries({ queryKey: ["staff-messages"] });
  };
  const remove = async (id: string) => {
    const { error } = await supabase.from("staff_messages").delete().eq("id", id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["staff-messages"] });
  };

  const others = staff.filter((s) => s.id !== user?.id);
  return (
    <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[260px_1fr]">
      <aside className="rounded-2xl border bg-card p-3">
        <h1 className="px-2 pb-2 text-lg font-bold text-primary">{t("Messages")}</h1>
        <button onClick={() => setPeer(null)} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium ${peer === null ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
          <Users className="h-4 w-4" /> {t("Whole team")}
          {!!unread.byThread["team"] && <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-white">{unread.byThread["team"]}</span>}
        </button>
        {alerts === "off" && (
          <button onClick={async () => { await enableDesktopAlerts(); setAlerts(desktopAlertsState()); }} className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted">
            <Bell className="h-4 w-4" /> {t("Enable desktop alerts")}
          </button>
        )}
        <p className="mt-3 px-2 text-xs font-semibold uppercase text-muted-foreground">{t("Private messages")}</p>
        {others.map((s) => (
          <button key={s.id} onClick={() => setPeer(s.id)} className={`mt-1 w-full rounded-lg px-3 py-2 text-left text-sm ${peer === s.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            <span className="flex items-center font-medium">{s.full_name || s.email}{!!unread.byThread[s.id] && <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-white">{unread.byThread[s.id]}</span>}</span>
            {s.job_title && <span className="block text-xs opacity-75">{s.job_title}</span>}
          </button>
        ))}
      </aside>
      <section className="flex h-[70vh] flex-col rounded-2xl border bg-card">
        <header className="border-b px-4 py-3 font-semibold">{peer === null ? t("Whole team") : name(peer)}</header>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {thread.length === 0 && <p className="text-sm text-muted-foreground">{t("No messages yet. Say hello!")}</p>}
          {thread.map((m) => {
            const mine = m.sender_id === user?.id;
            return (
              <div key={m.id} className={`group max-w-[80%] ${mine ? "ml-auto text-right" : ""}`}>
                <p className="text-xs text-muted-foreground">{mine ? t("You") : name(m.sender_id)} · {new Date(m.created_at).toLocaleString()}</p>
                <div className={`mt-1 inline-block whitespace-pre-wrap rounded-2xl px-3 py-2 text-left text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{m.body}</div>
                {(mine || isAdmin) && <button onClick={() => remove(m.id)} aria-label={t("Delete")} className="ml-2 opacity-0 group-hover:opacity-100"><Trash2 className="inline h-3 w-3 text-destructive" /></button>}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
        <form className="flex items-end gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Write a message…")}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <Button type="submit" size="icon" disabled={!text.trim()} aria-label={t("Send")}><Send className="h-4 w-4" /></Button>
        </form>
      </section>
    </div>
  );
}
