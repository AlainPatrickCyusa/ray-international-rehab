import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { REPORT_TYPES } from "@/lib/clinic";

export const Route = createFileRoute("/_authenticated/portal/reports")({
  head: () => ({ meta: [
    { title: "Clinical reports | SM-International Rehab" }, { name: "description", content: "Submit private clinical reports for administrator review." },
    { property: "og:title", content: "Clinical reports | SM-International Rehab" }, { property: "og:description", content: "Staff reports and administrator feedback." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: ReportsPage,
});

const schema = z.object({
  report_type: z.string().min(1).max(60),
  title: z.string().trim().min(3, "Title required").max(200),
  content: z.string().trim().min(10, "Please write the report content").max(20000),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  patient_id: z.string().transform((v) => v || null),
});

export const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  submitted: "secondary", reviewed: "default", "needs changes": "destructive",
};

function ReportsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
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

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form).entries()));
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Invalid input"); return; }
    const { error } = await supabase.from("reports").insert(parsed.data);
    if (error) { toast.error(error.message); return; }
    toast.success("Report sent to the administrator");
    form.reset();
    qc.invalidateQueries({ queryKey: ["my-reports"] });
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
      <section>
        <h1 className="text-3xl font-bold text-primary">Write a report</h1>
        <p className="text-muted-foreground">Reports are sent straight to the admin center for review.</p>
        <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Report type</Label>
              <select name="report_type" className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                {REPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <select name="priority" defaultValue="normal" className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Patient (optional)</Label>
            <select name="patient_id" className="h-9 w-full rounded-md border bg-background px-3 text-sm">
              <option value="">— General / not patient-specific —</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5"><Label htmlFor="title">Title</Label><Input id="title" name="title" required maxLength={200} /></div>
          <div className="space-y-1.5"><Label htmlFor="content">Report</Label><Textarea id="content" name="content" rows={10} required placeholder="Observations, interventions, progress, recommendations…" /></div>
          <Button type="submit"><Send className="mr-2 h-4 w-4" />Send to admin</Button>
        </form>
      </section>
      <section>
        <h2 className="text-xl font-bold">My submitted reports</h2>
        <div className="mt-4 space-y-3">
          {reports.map((r) => (
            <article key={r.id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{r.title}</h3>
                <Badge variant={STATUS_VARIANT[r.status] ?? "outline"}>{r.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{r.report_type} · {r.patients?.full_name ?? "General"} · {new Date(r.created_at).toLocaleString()}</p>
              {r.admin_feedback && <p className="mt-3 rounded-lg bg-accent p-3 text-sm text-accent-foreground"><b>Admin feedback:</b> {r.admin_feedback}</p>}
            </article>
          ))}
          {reports.length === 0 && <p className="text-muted-foreground">No reports yet.</p>}
        </div>
      </section>
    </div>
  );
}
