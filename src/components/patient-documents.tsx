import { useLanguage } from "@/components/language-provider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { documentSchema } from "@/lib/care-schema";

export function PatientDocuments({ patientId }: { patientId: string }) {
  const { t } = useLanguage();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const { data: files = [], error } = useQuery({ queryKey: ["patient-documents", patientId], queryFn: async () => {
    const result = await supabase.storage.from("patient-documents").list(patientId, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
    if (result.error) throw result.error;
    return result.data;
  } });
  return <section className="space-y-3 border-t pt-4">
    <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{t("Medical documents")}</h3>
      <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()}><Upload className="mr-2 h-4 w-4" />{busy ? t("Uploading…") : t("Upload document")}</Button></div>
    <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png" className="hidden" aria-label={t("Medical document")} onChange={async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const parsed = documentSchema.safeParse({ size: file.size, type: file.type });
      if (!parsed.success) { toast.error(t(parsed.error.issues[0]?.message ?? "Invalid input")); e.target.value = ""; return; }
      setBusy(true);
      try {
        const name = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150);
        const result = await supabase.storage.from("patient-documents").upload(`${patientId}/${crypto.randomUUID()}--${name}`, file, { contentType: file.type });
        if (result.error) throw result.error;
        await qc.invalidateQueries({ queryKey: ["patient-documents", patientId] }); toast.success(t("Document uploaded"));
      } catch (err) { toast.error(err instanceof Error ? err.message : "Upload failed"); }
      finally { setBusy(false); if (input.current) input.current.value = ""; }
    }} />
    {error && <p role="alert" className="text-sm text-destructive">{t("Documents could not be loaded.")}</p>}
    {!error && files.length === 0 && <p className="text-sm text-muted-foreground">{t("No documents attached.")}</p>}
    {files.map((file) => <div key={file.name} className="flex items-center justify-between gap-2 border-b py-2"><span className="min-w-0 break-all text-sm">{file.name.split("--").slice(1).join("--") || file.name}</span><Button type="button" size="icon" variant="ghost" title={t("Download document")} aria-label={`Download ${file.name}`} onClick={async () => {
      const result = await supabase.storage.from("patient-documents").createSignedUrl(`${patientId}/${file.name}`, 60, { download: true });
      if (result.error) { toast.error(t("Unable to download document")); return; }
      window.open(result.data.signedUrl, "_blank", "noopener,noreferrer");
    }}><Download className="h-4 w-4" /></Button></div>)}
  </section>;
}