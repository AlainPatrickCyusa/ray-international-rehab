import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download, ExternalLink, Megaphone, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { LinkifiedText, extractLinks, toHref } from "@/components/linkified-text";
import { getAnnouncementFile } from "@/lib/announcement-files.functions";
const feesPdf = { url: "/home-intervention-fees-2026-2027.pdf" };

export const Route = createFileRoute("/announcements")({
  head: () => ({
    meta: [
      { title: "Announcements | Ray International Rehab" },
      { name: "description", content: "Latest news, fees and notices from Ray International Rehab in Kigali." },
      { property: "og:title", content: "Clinic Announcements | Ray International Rehab" },
      { property: "og:description", content: "News, fees and notices from Ray International Rehab." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnnouncementsPage,
});

const STORAGE = "storage:";

function useFileUrl(id: string, url: string | null) {
  const getFile = useServerFn(getAnnouncementFile);
  return useQuery({
    queryKey: ["announcement-file", id, url],
    enabled: !!url,
    staleTime: 240_000,
    refetchInterval: 240_000,
    queryFn: async () => {
      if (!url?.startsWith(STORAGE)) return url;
      return getFile({ data: { id } });
    },
  });
}

type Row = { id: string; created_at: string; title: string; body: string | null; file_url: string | null; file_type: string | null };

function Card({ a, isAdmin, onDelete }: { a: Row; isAdmin: boolean; onDelete: (a: Row) => void }) {
  const { t } = useLanguage();
  const { data: src } = useFileUrl(a.id, a.file_url);
  const links = extractLinks(a.body);
  return (
    <article className="overflow-hidden rounded-2xl border bg-card">
      {src && a.file_type === "image" && <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={a.title} className="w-full" /></a>}
      <div className="space-y-2 p-6">
        <p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</p>
        <h2 className="text-xl font-bold text-primary">{a.title}</h2>
        {a.body && <LinkifiedText text={a.body} className="whitespace-pre-wrap text-sm" />}
        {links.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Links")}</p>
            {links.map((u) => (
              <div key={u} className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2">
                <a href={toHref(u)} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <ExternalLink className="h-4 w-4 shrink-0" /><span className="truncate">{u.replace(/^https?:\/\//i, "")}</span>
                </a>
                <Button type="button" size="sm" variant="ghost" aria-label={t("Copy link")} onClick={() => { navigator.clipboard.writeText(toHref(u)); toast.success(t("Link copied")); }}><Copy className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-2">
          {src && a.file_type !== "image" && <Button asChild size="sm"><a href={src} target="_blank" rel="noreferrer"><Download className="mr-2 h-4 w-4" />{t("Open attachment")}</a></Button>}
          {isAdmin && <Button size="sm" variant="outline" onClick={() => onDelete(a)}><Trash2 className="mr-2 h-4 w-4" />{t("Delete")}</Button>}
        </div>
      </div>
    </article>
  );
}

function UploadForm() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-3 rounded-2xl border border-dashed bg-card p-6" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const fd = new FormData(form);
      const title = String(fd.get("title") || "").trim();
      const file = fd.get("file") as File | null;
      if (title.length < 3) { toast.error(t("Add a title")); return; }
      setBusy(true);
      let file_url: string | null = null, file_type: string | null = null;
      if (file && file.size) {
        const path = `${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const up = await supabase.storage.from("announcements").upload(path, file, { contentType: file.type });
        if (up.error) { setBusy(false); toast.error(up.error.message); return; }
        file_url = STORAGE + path; file_type = file.type.startsWith("image/") ? "image" : "file";
      }
      const linkUrl = String(fd.get("link_url") || "").trim();
      const linkLabel = String(fd.get("link_label") || "").trim();
      const message = [String(fd.get("body") || "").trim(), linkUrl ? (linkLabel ? `${linkLabel}: ${linkUrl}` : linkUrl) : ""].filter(Boolean).join("\n\n");
      const { error } = await supabase.from("announcements").insert({ title, body: message || null, file_url, file_type });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      toast.success(t("Announcement published"));
      form.reset();
      qc.invalidateQueries({ queryKey: ["announcements"] });
    }}>
      <h2 className="font-semibold">{t("Post a new announcement")}</h2>
      <Input name="title" placeholder={t("Title")} />
      <Textarea name="body" rows={3} placeholder={t("Message (optional)")} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input name="link_label" placeholder={t("Link name, e.g. Register here (optional)")} />
        <Input name="link_url" type="url" placeholder={t("Link, e.g. https://… (optional)")} />
      </div>
      <Input name="file" type="file" accept="image/*,application/pdf" />
      <Button type="submit" disabled={busy}>{busy ? t("Publishing…") : t("Publish")}</Button>
    </form>
  );
}

function AnnouncementsPage() {
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => (await supabase.from("announcements").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const remove = async (a: Row) => {
    if (!confirm(t("Delete this announcement?"))) return;
    if (a.file_url?.startsWith(STORAGE)) await supabase.storage.from("announcements").remove([a.file_url.slice(STORAGE.length)]);
    const { error } = await supabase.from("announcements").delete().eq("id", a.id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["announcements"] });
  };
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-16">
        <p className="flex items-center gap-2 font-semibold text-brand-green"><Megaphone className="h-5 w-5" />{t("Announcements")}</p>
        <h1 className="text-4xl font-extrabold text-primary">{t("Clinic news and notices")}</h1>
        {isAdmin && <UploadForm />}
        {isLoading && <p className="text-muted-foreground">{t("Loading…")}</p>}
        {data.map((a) => <Card key={a.id} a={a} isAdmin={isAdmin} onDelete={remove} />)}
        <p className="text-sm text-muted-foreground"><a className="underline" href={feesPdf.url} target="_blank" rel="noreferrer" download>{t("Download the home intervention fees 2026–2027 (PDF)")}</a></p>
      </main>
      <SiteFooter />
    </>
  );
}
