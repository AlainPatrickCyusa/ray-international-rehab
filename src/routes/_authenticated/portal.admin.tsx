import { useLanguage } from "@/components/language-provider";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/portal/admin")({
  head: () => ({ meta: [
    { title: "Administration | SM-International Rehab" }, { name: "description", content: "Private clinic reports, staff identities and alert preferences." },
    { property: "og:title", content: "Administration | SM-International Rehab" }, { property: "og:description", content: "Clinic administrator workspace." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: AdminPage,
});

function AdminPage() {
  const { t } = useLanguage();
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();

  useEffect(() => {
    const ch = supabase
      .channel("admin-inbox")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports" }, () => {
        toast.info("New report received");
        qc.invalidateQueries({ queryKey: ["admin-reports"] });
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "intake_submissions" }, () => {
        toast.info("New intake request received");
        qc.invalidateQueries({ queryKey: ["admin-intakes"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  if (loading) return null;
  if (!isAdmin) return <p className="text-muted-foreground">{t("Only administrators can open this page.")}</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-primary">{t("Admin center")}</h1>
      <p className="text-muted-foreground">{t("Reports from staff, intake requests from the website, and team access.")}</p>
      <Tabs defaultValue="reports" className="mt-6">
        <TabsList>
          <TabsTrigger value="reports">{t("Reports inbox")}</TabsTrigger>
          <TabsTrigger value="intakes">{t("Intake requests")}</TabsTrigger>
          <TabsTrigger value="staff">{t("Staff & roles")}</TabsTrigger>
          <TabsTrigger value="alerts">{t("Email alerts")}</TabsTrigger>
        </TabsList>
        <TabsContent value="reports"><ReportsInbox /></TabsContent>
        <TabsContent value="intakes"><Intakes /></TabsContent>
        <TabsContent value="staff"><Staff /></TabsContent>
        <TabsContent value="alerts"><AlertSettings /></TabsContent>
      </Tabs>
    </div>
  );
}

function useProfiles() {
  return useQuery({
    queryKey: ["profiles"],
    queryFn: async () => (await supabase.from("profiles").select("*").order("created_at")).data ?? [],
  });
}

function ReportsInbox() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [filter, setFilter] = useState("submitted");
  const { data: profiles = [] } = useProfiles();
  const { data: reports = [] } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => (await supabase.from("reports").select("*, patients(full_name)").order("created_at", { ascending: false })).data ?? [],
  });
  const name = (id: string) => profiles.find((p) => p.id === id)?.full_name || profiles.find((p) => p.id === id)?.email || "Staff";
  const list = reports.filter((r) => filter === "all" || r.status === filter);

  const review = async (id: string, status: string, admin_feedback: string) => {
    const { error } = await supabase.from("reports").update({ status, admin_feedback: admin_feedback || null, reviewed_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Report updated");
    qc.invalidateQueries({ queryKey: ["admin-reports"] });
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {["submitted", "reviewed", "needs changes", "all"].map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>{t(f)}</Button>
        ))}
      </div>
      <div className="mt-4 space-y-4">
        {list.map((r) => <ReportCard key={r.id} r={r} author={name(r.author_id)} onReview={review} />)}
        {list.length === 0 && <p className="text-muted-foreground">{t("Nothing here.")}</p>}
      </div>
    </div>
  );
}

function ReportCard({ r, author, onReview }: { r: Tables<"reports"> & { patients: { full_name: string } | null }; author: string; onReview: (id: string, s: string, f: string) => void }) {
  const { t } = useLanguage();
  const [fb, setFb] = useState(r.admin_feedback ?? "");
  return (
    <article className="rounded-2xl border bg-card p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold">{r.title}</h3>
        <Badge variant="outline">{t(r.report_type)}</Badge>
        {(r.priority === "high" || r.priority === "urgent") && <Badge variant="destructive">{t(r.priority)}</Badge>}
        <Badge variant="secondary" className="ml-auto">{t(r.status)}</Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">By {author} · Patient: {r.patients?.full_name ?? "General"} · {new Date(r.created_at).toLocaleString()}</p>
      <p className="mt-4 whitespace-pre-wrap text-sm">{r.content}</p>
      <Textarea className="mt-4" rows={2} placeholder={t("Feedback to the staff member (optional)")} value={fb} onChange={(e) => setFb(e.target.value)} />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onReview(r.id, "reviewed", fb)}>{t("Mark reviewed")}</Button>
        <Button size="sm" variant="outline" onClick={() => onReview(r.id, "needs changes", fb)}>{t("Request changes")}</Button>
      </div>
    </article>
  );
}

function Intakes() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const { data: rows = [] } = useQuery({
    queryKey: ["admin-intakes"],
    queryFn: async () => (await supabase.from("intake_submissions").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const update = async (id: string, patch: Partial<Tables<"intake_submissions">>) => {
    const { error } = await supabase.from("intake_submissions").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["admin-intakes"] });
  };
  const toPatient = async (i: Tables<"intake_submissions">) => {
    const { error } = await supabase.from("patients").insert({
      full_name: i.full_name, phone: i.phone, gender: i.gender, address: i.address,
      guardian_name: i.guardian_name, guardian_phone: i.guardian_phone, diagnosis: i.diagnosis,
      services: i.support_areas, notes: `From intake: ${i.main_reason}`,
    });
    if (error) { toast.error(error.message); return; }
    await update(i.id, { status: "converted" });
    toast.success("Patient record created");
  };

  return (
    <div className="mt-4 space-y-4">
      {rows.map((i) => (
        <details key={i.id} className="rounded-2xl border bg-card p-5">
          <summary className="flex cursor-pointer flex-wrap items-center gap-2">
            <span className="font-semibold">{i.full_name}</span>
            <span className="text-sm text-muted-foreground">{i.phone} · {new Date(i.created_at).toLocaleDateString()}</span>
            <Badge className="ml-auto" variant={i.status === "new" ? "default" : "secondary"}>{t(i.status)}</Badge>
          </summary>
          <div className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {([
              ["Main reason", i.main_reason], ["Referral source", i.referral_source], ["Preferred name", i.preferred_name],
              ["DOB / Age", i.date_of_birth], ["Gender", i.gender], ["Address", i.address], ["Email", i.email],
              ["Contact method", i.contact_method], ["Guardian", [i.guardian_name, i.guardian_relationship, i.guardian_phone, i.guardian_email].filter(Boolean).join(" · ")],
              ["Emergency contact", [i.emergency_name, i.emergency_relationship, i.emergency_phone].filter(Boolean).join(" · ")],
              ["Support areas", i.support_areas.join(", ")], ["Diagnosis", i.diagnosis], ["School / work", i.school_workplace],
              ["Preferred times", i.preferred_times], ["Format", i.location_format], ["Signed by", i.signature_name],
            ] as const).map(([k, v]) => v ? <p key={k}><b>{k}:</b> {v}</p> : null)}
          </div>
          <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px_auto]" onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const at = String(fd.get("appointment_at") || "");
            update(i.id, { admin_notes: String(fd.get("admin_notes") || "") || null, appointment_at: at ? new Date(at).toISOString() : null, status: at ? "scheduled" : i.status === "new" ? "contacted" : i.status });
          }}>
            <Input name="admin_notes" placeholder="Administrative notes" defaultValue={i.admin_notes ?? ""} />
            <Input name="appointment_at" type="datetime-local" defaultValue={i.appointment_at ? i.appointment_at.slice(0, 16) : ""} />
            <Button type="submit" size="sm">{t("Save")}</Button>
          </form>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="outline" onClick={() => toPatient(i)} disabled={i.status === "converted"}>{t("Create patient record")}</Button>
            <Button size="sm" variant="ghost" onClick={() => update(i.id, { status: "closed" })}>{t("Close")}</Button>
          </div>
        </details>
      ))}
      {rows.length === 0 && <p className="text-muted-foreground">{t("No intake requests yet.")}</p>}
    </div>
  );
}

function Staff() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const { user } = useAuth();
  const { data: profiles = [] } = useProfiles();
  const { data: roles = [] } = useQuery({
    queryKey: ["all-roles"],
    queryFn: async () => (await supabase.from("user_roles").select("*")).data ?? [],
  });
  const has = (uid: string, role: string) => roles.some((r) => r.user_id === uid && r.role === role);
  const toggle = async (uid: string, role: "admin" | "staff") => {
    const res = has(uid, role)
      ? await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", role)
      : await supabase.from("user_roles").insert({ user_id: uid, role });
    if (res.error) { toast.error(res.error.message); return; }
    qc.invalidateQueries({ queryKey: ["all-roles"] });
  };
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left"><tr><th className="p-3">{t("Name")}</th><th className="p-3">{t("Email")}</th><th className="p-3">{t("Clinical identity")}</th><th className="p-3">{t("Staff")}</th><th className="p-3">{t("Admin")}</th></tr></thead>
        <tbody>
          {profiles.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="p-3">{p.full_name || "—"}</td>
              <td className="p-3">{p.email}</td>
              <td className="p-3"><p>{[p.job_title, p.specialty].filter(Boolean).join(" · ") || "Not completed"}</p><p className="text-xs text-muted-foreground">{p.license_number}</p><p className="max-w-sm whitespace-pre-wrap text-xs">{p.qualifications}</p></td>
              <td className="p-3"><input type="checkbox" checked={has(p.id, "staff")} onChange={() => toggle(p.id, "staff")} /></td>
              <td className="p-3"><input type="checkbox" checked={has(p.id, "admin")} disabled={p.id === user?.id} onChange={() => toggle(p.id, "admin")} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="p-3 text-xs text-muted-foreground">{t("New staff sign up on the Staff login page, then appear here for approval.")}</p>
    </div>
  );
}

function AlertSettings() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["alert-settings"],
    queryFn: async () => (await supabase.from("alert_settings").select("*").eq("id", 1).maybeSingle()).data,
  });
  const [form, setForm] = useState({ alerts_enabled: true, alert_email: "", alert_on_reports: true, alert_on_intakes: true });
  useEffect(() => {
    if (data) setForm({ alerts_enabled: data.alerts_enabled, alert_email: data.alert_email ?? "", alert_on_reports: data.alert_on_reports, alert_on_intakes: data.alert_on_intakes });
  }, [data]);
  const save = async () => {
    const email = form.alert_email.trim();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast.error("Enter a valid email address"); return; }
    const { error } = await supabase.from("alert_settings").upsert({ id: 1, ...form, alert_email: email || null, updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    toast.success(t("Alert settings saved"));
    qc.invalidateQueries({ queryKey: ["alert-settings"] });
  };
  const box = (k: "alerts_enabled" | "alert_on_reports" | "alert_on_intakes", label: string) => (
    <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />{t(label)}</label>
  );
  return (
    <div className="mt-4 max-w-xl space-y-4 rounded-2xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">{t("Choose where new report and booking alerts are sent. Emails start once the clinic's sending domain is verified.")}</p>
      {box("alerts_enabled", "Send email alerts")}
      <div className="space-y-1.5"><label className="text-sm font-medium" htmlFor="alert_email">{t("Alert email address")}</label>
        <Input id="alert_email" type="email" value={form.alert_email} onChange={(e) => setForm({ ...form, alert_email: e.target.value })} placeholder="admin@yourclinic.com" /></div>
      {box("alert_on_reports", "Alert me when a doctor submits a report")}
      {box("alert_on_intakes", "Alert me when a new booking form arrives")}
      <Button onClick={save}>{t("Save settings")}</Button>
    </div>
  );
}
