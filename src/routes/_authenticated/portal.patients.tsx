import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import { z } from "zod";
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
  component: PatientsPage,
});

const opt = (n: number) => z.string().trim().max(n).transform((v) => v || null);
const schema = z.object({
  full_name: z.string().trim().min(2, "Name required").max(150),
  date_of_birth: z.string().transform((v) => v || null),
  gender: opt(40), phone: opt(40), guardian_name: opt(150), guardian_phone: opt(40),
  address: opt(250), diagnosis: opt(2000), notes: opt(5000),
});

function PatientsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tables<"patients"> | null>(null);
  const [q, setQ] = useState("");
  const { data: patients = [] } = useQuery({
    queryKey: ["patients"],
    queryFn: async () => (await supabase.from("patients").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const filtered = patients.filter((p) => p.full_name.toLowerCase().includes(q.toLowerCase()));

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(fd.entries()));
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Invalid input"); return; }
    const services = fd.getAll("services").map(String);
    const status = String(fd.get("status") || "active");
    const res = editing
      ? await supabase.from("patients").update({ ...parsed.data, services, status }).eq("id", editing.id)
      : await supabase.from("patients").insert({ ...parsed.data, services, status });
    if (res.error) { toast.error(res.error.message); return; }
    toast.success(editing ? "Patient updated" : "Patient recorded");
    setOpen(false); setEditing(null);
    qc.invalidateQueries({ queryKey: ["patients"] });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Patients</h1>
          <p className="text-muted-foreground">Record and update patient files.</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1 h-4 w-4" />New patient</Button>
      </div>
      <div className="relative mt-6 max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <button key={p.id} onClick={() => { setEditing(p); setOpen(true); }} className="rounded-2xl border bg-card p-5 text-left hover:shadow-soft">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold">{p.full_name}</h3>
              <Badge variant={p.status === "active" ? "default" : "secondary"}>{p.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.phone || p.guardian_phone || "No phone"} · Added {new Date(p.created_at).toLocaleDateString()}</p>
            {p.diagnosis && <p className="mt-2 line-clamp-2 text-sm">{p.diagnosis}</p>}
            <div className="mt-3 flex flex-wrap gap-1">{p.services.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}</div>
          </button>
        ))}
        {filtered.length === 0 && <p className="text-muted-foreground">No patients yet.</p>}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? "Edit patient record" : "Record new patient"}</DialogTitle></DialogHeader>
          <form key={editing?.id ?? "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <F label="Full name *" name="full_name" d={editing?.full_name} required />
            <F label="Date of birth" name="date_of_birth" type="date" d={editing?.date_of_birth} />
            <F label="Gender" name="gender" d={editing?.gender} />
            <F label="Phone" name="phone" d={editing?.phone} />
            <F label="Guardian name" name="guardian_name" d={editing?.guardian_name} />
            <F label="Guardian phone" name="guardian_phone" d={editing?.guardian_phone} />
            <div className="sm:col-span-2"><F label="Address" name="address" d={editing?.address} /></div>
            <div className="sm:col-span-2 space-y-1.5"><Label>Diagnosis / medical info</Label><Textarea name="diagnosis" defaultValue={editing?.diagnosis ?? ""} rows={2} /></div>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">Services</legend>
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => (
                  <label key={s.slug} className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs has-[:checked]:bg-secondary">
                    <input type="checkbox" name="services" value={s.title} defaultChecked={editing?.services.includes(s.title)} />{s.title}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="sm:col-span-2 space-y-1.5"><Label>Clinical notes</Label><Textarea name="notes" defaultValue={editing?.notes ?? ""} rows={4} /></div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <select name="status" defaultValue={editing?.status ?? "active"} className="h-9 w-full rounded-md border bg-background px-3 text-sm">
                <option value="active">active</option><option value="on hold">on hold</option><option value="discharged">discharged</option>
              </select>
            </div>
            <div className="flex items-end justify-end sm:col-span-1"><Button type="submit">Save</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function F({ label, name, d, type = "text", required }: { label: string; name: string; d?: string | null | undefined; type?: string; required?: boolean }) {
  return <div className="space-y-1.5"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} defaultValue={d ?? ""} required={required} /></div>;
}
