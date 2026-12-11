import { useLanguage } from "@/components/language-provider";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Send, Save, Pencil, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { REPORT_TYPES } from "@/lib/clinic";
import { draftReportSchema, sendReportSchema } from "@/lib/report-schema";

export const Route = createFileRoute("/_authenticated/portal/reports")({
  head: () => ({ meta: [
    { title: "Clinical reports | Ray International Rehab" }, { name: "description", content: "Draft and submit private clinical reports for administrator review." },
    { property: "og:title", content: "Clinical reports | Ray International Rehab" }, { property: "og:description", content: "Staff reports, drafts and administrator feedback." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: ReportsPage,
});

export const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  draft: "outline", submitted: "secondary", reviewed: "default", "needs changes": "destructive",
};

type FormState = { report_type: string; priority: string; patient_id: string; title: string; content: string };
const EMPTY: FormState = { report_type: REPORT_TYPES[0] ?? "Progress note", priority: "normal", patient_id: "", title: "", content: "" };

function ReportsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients-min"],
    queryFn: async () => (await supabase.from("patients").select("id, full_name").order("full_name")).data ?? [],
  });
  const { data: reports = [] } = useQuery({
    queryKey: ["my-reports", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return [];
      const result = await supabase.from("reports").select("*, patients(full_name)").eq("author_id", user.id).order("created_at", { ascending: false });
      if (result.error) throw result.error;
      return result.data;
    },
  });
  const drafts = reports.filter((r) => r.status === "draft");
  const sent = reports.filter((r) => r.status !== "draft");

  const reset = () => { setForm(EMPTY); setEditingId(null); };

  const save = async (status: "draft" | "submitted") => {
    const parsed = (status === "draft" ? draftReportSchema : sendReportSchema).safeParse(form);
    if (!parsed.success) { toast.error(t(parsed.error.issues[0]?.message ?? "Invalid input")); return; }
    setBusy(true);
    const row = { ...parsed.data, status };
    const { error } = editingId
      ? await supabase.from("reports").update(row).eq("id", editingId)
      : await supabase.from("reports").insert(row);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(status === "draft" ? "Draft saved — only you can see it" : "Report sent to the administrator");
    reset();
    qc.invalidateQueries({ queryKey: ["my-reports"] });
  };

  const editDraft = (r: (typeof reports)[number]) => {
    setEditingId(r.id);
    setForm({ report_type: r.report_type, priority: r.priority, patient_id: r.patient_id ?? "", title: r.title, content: r.content });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const deleteDraft = async (id: string) => {
    const { error } = await supabase.from("reports").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    if (editingId === id) reset();
    toast.success(t("Draft deleted"));
    qc.invalidateQueries({ queryKey: ["my-reports"] });
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
      <section>
        <h1 className="text-3xl font-bold text-primary">{editingId ? t("Edit draft") : t("Write a report")}</h1>
        <p className="text-muted-foreground">{t("Save a draft to finish later, or send it straight to the admin center for review.")}</p>
        <form onSubmit={(e) => { e.preventDefault(); save("submitted"); }} className="mt-6 space-y-4 rounded-2xl border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>{t("Report type")}</Label>
              <select value={form.report_type} onChange={set("report_type")} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                {REPORT_TYPES.map((type) => <option key={type} value={type}>{t(type)}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>{t("Priority")}</Label>
              <select value={form.priority} onChange={set("priority")} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                <option value="low">{t("Low")}</option><option value="normal">{t("Normal")}</option><option value="high">{t("High")}</option><option value="urgent">{t("Urgent")}</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>{t("Patient (optional)")}</Label>
            <select value={form.patient_id} onChange={set("patient_id")} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
              <option value="">{t("— General / not patient-specific —")}</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5"><Label htmlFor="title">{t("Title")}</Label><Input id="title" value={form.title} onChange={set("title")} maxLength={200} /></div>
          <div className="space-y-1.5"><Label htmlFor="content">{t("Report")}</Label><Textarea id="content" value={form.content} onChange={set("content")} rows={10} placeholder={t("Observations, interventions, progress, recommendations…")} /></div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}><Send className="mr-2 h-4 w-4" />{t("Send to admin")}</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => save("draft")}><Save className="mr-2 h-4 w-4" />{t("Save draft")}</Button>
            {editingId && <Button type="button" variant="ghost" onClick={reset}><X className="mr-2 h-4 w-4" />{t("Cancel")}</Button>}
          </div>
        </form>
      </section>
      <section className="space-y-8">
        <div>
          <h2 className="text-xl font-bold">{t("My drafts")}</h2>
          <div className="mt-4 space-y-3">
            {drafts.map((r) => (
              <article key={r.id} className="rounded-2xl border border-dashed bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{r.title || "Untitled draft"}</h3>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => editDraft(r)}><Pencil className="mr-1 h-3.5 w-3.5" />{t("Continue")}</Button>
                    <Button size="sm" variant="ghost" aria-label={t("Delete draft")} onClick={() => deleteDraft(r.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{t(r.report_type)} · {r.patients?.full_name ?? "General"} · saved {new Date(r.created_at).toLocaleString()}</p>
              </article>
            ))}
            {drafts.length === 0 && <p className="text-muted-foreground">{t("No drafts.")}</p>}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold">{t("My submitted reports")}</h2>
          <div className="mt-4 space-y-3">
            {sent.map((r) => (
              <article key={r.id} className="rounded-2xl border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{r.title}</h3>
                  <Badge variant={STATUS_VARIANT[r.status] ?? "outline"}>{t(r.status)}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{t(r.report_type)} · {r.patients?.full_name ?? "General"} · {new Date(r.created_at).toLocaleString()}</p>
                {r.admin_feedback && <p className="mt-3 rounded-lg bg-accent p-3 text-sm text-accent-foreground"><b>{t("Admin feedback:")}</b> {r.admin_feedback}</p>}
              </article>
            ))}
            {sent.length === 0 && <p className="text-muted-foreground">{t("No reports yet.")}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
