import { useLanguage } from "@/components/language-provider";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { patientSchema } from "@/lib/care-schema";
import { savePatient } from "@/lib/care.functions";
import { PatientDocuments } from "@/components/patient-documents";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SERVICES } from "@/lib/clinic";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/portal/patients")({
  head: () => ({ meta: [
    { title: "Patient care records | Ray International Rehab" },
    { name: "description", content: "Private patient diagnoses, treatments and medical documents." },
    { property: "og:title", content: "Patient care records | Ray International Rehab" },
    { property: "og:description", content: "Secure clinic patient care workspace." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: PatientsPage,
});

function PatientsPage() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const persist = useServerFn(savePatient);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tables<"patients"> | null>(null);
  const [q, setQ] = useState("");
  const { data: patients = [] } = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      const result = await supabase.from("patients").select("*").order("created_at", { ascending: false });
      if (result.error) throw result.error;
      return result.data;
    },
  });

  const filtered = patients.filter((p) => p.full_name.toLowerCase().includes(q.toLowerCase()));

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = patientSchema.safeParse({ ...Object.fromEntries(fd.entries()), services: fd.getAll("services").map(String) });
    if (!parsed.success) { toast.error(t(parsed.error.issues[0]?.message ?? "Invalid input")); return; }
    setSaving(true);
    try {
      const record = await persist({ data: { id: editing?.id ?? null, patient: parsed.data } });
      toast.success(editing ? "Patient updated" : "Patient recorded");
      setEditing(record);
      await qc.invalidateQueries({ queryKey: ["patients"] });
    } catch (err) { toast.error(err instanceof Error ? err.message : "Unable to save patient"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t("Patients")}</h1>
          <p className="text-muted-foreground">{t("Record and update patient files.")}</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1 h-4 w-4" />{t("New patient")}</Button>
      </div>
      <div className="relative mt-6 max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder={t("Search by name")} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <button key={p.id} onClick={() => { setEditing(p); setOpen(true); }} className="rounded-2xl border bg-card p-5 text-left hover:shadow-soft">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold">{p.full_name}</h3>
              <Badge variant={p.status === "active" ? "default" : "secondary"}>{t(p.status)}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.phone || p.guardian_phone || "No phone"} · Added {new Date(p.created_at).toLocaleDateString()}</p>
            {p.diagnosis && <p className="mt-2 line-clamp-2 text-sm">{p.diagnosis}</p>}
            <div className="mt-3 flex flex-wrap gap-1">{p.services.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}</div>
          </button>
        ))}
        {filtered.length === 0 && <p className="text-muted-foreground">{t("No patients yet.")}</p>}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? t("Edit patient record") : t("Record new patient")}</DialogTitle></DialogHeader>
          <form key={editing?.id ?? "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <F label={t("Full name *")} name="full_name" d={editing?.full_name} required />
            <F label={t("Date of birth")} name="date_of_birth" type="date" d={editing?.date_of_birth} />
            <F label={t("Gender")} name="gender" d={editing?.gender} />
            <F label={t("Phone")} name="phone" d={editing?.phone} />
            <F label={t("Guardian name")} name="guardian_name" d={editing?.guardian_name} />
            <F label={t("Guardian phone")} name="guardian_phone" d={editing?.guardian_phone} />
            <div className="sm:col-span-2"><F label={t("Address")} name="address" d={editing?.address} /></div>
            <div className="sm:col-span-2 space-y-1.5"><Label>{t("Diagnosis / medical info")}</Label><Textarea name="diagnosis" defaultValue={editing?.diagnosis ?? ""} rows={2} /></div>
            {([
              ["symptoms", "Current symptoms / concerns"], ["medical_history", "Medical and developmental history"],
              ["allergies", "Allergies"], ["medications", "Current medications and dosage"],
              ["assessment", "Clinical assessment"], ["treatment_plan", "Treatment plan and interventions"],
              ["treatment_goals", "Treatment goals and progress"], ["emergency_contact", "Emergency contact and phone"],
            ] as const).map(([name, label]) => <div key={name} className="space-y-1.5 sm:col-span-2"><Label htmlFor={name}>{t(label)}</Label><Textarea id={name} name={name} rows={3} defaultValue={editing?.[name] ?? ""} maxLength={name === "emergency_contact" ? 500 : name === "allergies" || name === "medications" ? 2000 : 5000} /></div>)}
            <F label={t("Follow-up date")} name="follow_up_date" type="date" d={editing?.follow_up_date} />
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">{t("Services")}</legend>
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => (
                  <label key={s.slug} className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs has-[:checked]:bg-secondary">
                    <input type="checkbox" name="services" value={s.title} defaultChecked={editing?.services.includes(s.title)} />{t(s.title)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="sm:col-span-2 space-y-1.5"><Label>{t("Clinical notes")}</Label><Textarea name="notes" defaultValue={editing?.notes ?? ""} rows={4} /></div>
            <div className="space-y-1.5">
              <Label>{t("Status")}</Label>
              <select name="status" defaultValue={editing?.status ?? "active"} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                <option value="active">{t("active")}</option><option value="on hold">{t("on hold")}</option><option value="discharged">{t("discharged")}</option>
              </select>
            </div>
            <div className="flex items-end justify-end sm:col-span-1"><Button type="submit" disabled={saving}>{saving ? t("Saving…") : t("Save")}</Button></div>
          </form>
          {editing && <PatientDocuments patientId={editing.id} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function F({ label, name, d, type = "text", required }: { label: string; name: string; d?: string | null | undefined; type?: string; required?: boolean }) {
  const { t } = useLanguage();
  return <div className="space-y-1.5"><Label htmlFor={name}>{t(label)}</Label><Input id={name} name={name} type={type} defaultValue={d ?? ""} required={required} /></div>;
}
