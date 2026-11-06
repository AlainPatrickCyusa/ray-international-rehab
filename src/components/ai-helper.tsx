import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { HeartHandshake, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export function AiHelper() {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: () => ({ language }),
      headers: async (): Promise<Record<string, string>> => {
        const { data } = await supabase.auth.getSession();
        return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
      },
    }),
  });
  const { user } = useAuth();
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages, status]);
  useEffect(() => { if (open && !busy) inputRef.current?.focus(); }, [open, busy]);

  const send = () => {
    const text = input.trim();
    if (!text || busy) return;
    sendMessage({ text });
    setInput("");
  };

  if (!user) return null;

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} aria-label={t("Ask our helper")}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg hover:opacity-90">
        <HeartHandshake className="h-5 w-5" /> {t("Ask our helper")}
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex h-[min(560px,80vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
      <div className="flex items-center gap-2 bg-primary px-4 py-3 text-primary-foreground">
        <HeartHandshake className="h-5 w-5" />
        <div className="flex-1"><p className="font-semibold leading-tight">{t("Clinic helper")}</p><p className="text-xs opacity-80">{t("Automatic answers about our clinic")}</p></div>
        <button onClick={() => setOpen(false)} aria-label={t("Close")}><X className="h-5 w-5" /></button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {messages.length === 0 && <p className="text-muted-foreground">{t("Hello! Ask me about our services, fees, announcements or how to book.")}</p>}
        {messages.map((m) => {
          const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
          if (!text) return null;
          return m.role === "user"
            ? <div key={m.id} className="ml-auto max-w-[85%] rounded-2xl bg-primary px-3 py-2 text-primary-foreground">{text}</div>
            : <div key={m.id} className="prose prose-sm max-w-none text-foreground dark:prose-invert"><ReactMarkdown>{text}</ReactMarkdown></div>;
        })}
        {status === "submitted" && <p className="animate-pulse text-muted-foreground">{t("Typing…")}</p>}
        {error && <p className="text-destructive">{error.message || t("Something went wrong. Please try again.")}</p>}
        <div ref={endRef} />
      </div>
      <form className="flex items-end gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea ref={inputRef} rows={1} value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={t("Type your question…")} className="max-h-28 flex-1 resize-none rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
        <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label={t("Send")}><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
}
