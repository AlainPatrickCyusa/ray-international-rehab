import { useLanguage } from "@/components/language-provider";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { doctorSchema } from "@/lib/care-schema";
import { saveDoctor } from "@/lib/care.functions";

export const Route = createFileRoute("/_authenticated/portal/profile")({
  head: () => ({ meta: [
    { title: "My clinical identity | Ray International Rehab" },
    { name: "description", content: "Manage your clinic identity and professional qualifications." },
    { property: "og:title", content: "Clinical identity | Ray International Rehab" },
    { property: "og:description", content: "Private clinician identity and qualifications." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const qc = useQueryClient();
  const save = useServerFn(saveDoctor);
  const [busy, setBusy] = useState(false);
  const { data: profile, isPending, error } = useQuery({
    queryKey: ["my-profile", user?.id], enabled: Boolean(user),
    queryFn: async () => {
      if (!user) throw new Error("Sign in first");
      const result = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (result.error) throw result.error;
      return result.data;
    },
  });
  if (isPending) return <p>{t("Loading identity…")}</p>;
  if (error) return <p role="alert">{t("Your identity could not be loaded. Please refresh and try again.")}</p>;
  return <section className="max-w-2xl">
    <h1 className="text-3xl font-bold text-primary">{t("My clinical identity")}</h1>
    <p className="mt-2 text-muted-foreground">{user?.email}</p>
    {user && <PhotoUploader userId={user.id} name={profile?.full_name ?? null} photoUrl={profile?.photo_url ?? null} />}
    <form className="mt-8 grid gap-5 sm:grid-cols-2" onSubmit={async (e) => {
      e.preventDefault();
      const parsed = doctorSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget).entries()));
      if (!parsed.success) { toast.error(t(parsed.error.issues[0]?.message ?? "Invalid input")); return; }
      setBusy(true);
      try { await save({ data: parsed.data }); await qc.invalidateQueries({ queryKey: ["my-profile"] }); await qc.invalidateQueries({ queryKey: ["profiles"] }); toast.success(t("Clinical identity saved")); }
      catch (err) { toast.error(err instanceof Error ? err.message : "Unable to save identity"); }
      finally { setBusy(false); }
    }}>
      {([
        ["full_name", "Full name", profile?.full_name], ["job_title", "Professional title", profile?.job_title],
        ["specialty", "Specialty", profile?.specialty], ["license_number", "Registration / license number", profile?.license_number],
        ["phone", "Work phone", profile?.phone],
      ] as const).map(([name, label, value]) => <div key={name} className="space-y-2"><Label htmlFor={name}>{t(label)}</Label><Input id={name} name={name} defaultValue={value ?? ""} required={name === "full_name"} /></div>)}
      <div className="space-y-2 sm:col-span-2"><Label htmlFor="qualifications">{t("Qualifications and clinical experience")}</Label><Textarea id="qualifications" name="qualifications" rows={5} maxLength={2000} defaultValue={profile?.qualifications ?? ""} /></div>
      <Button type="submit" disabled={busy} className="justify-self-start">{busy ? t("Saving…") : t("Save identity")}</Button>
    </form>
  </section>;
}

function PhotoUploader({ userId, name, photoUrl }: { userId: string; name: string | null; photoUrl: string | null }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const initials = (name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { toast.error("Use a JPG, PNG or WebP image"); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2 MB"); return; }
    setBusy(true);
    try {
      const path = userId + "/" + Date.now() + "." + file.type.split("/")[1];
      const up = await supabase.storage.from("staff-photos").upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      const { data } = supabase.storage.from("staff-photos").getPublicUrl(path);
      const upd = await supabase.from("profiles").update({ photo_url: data.publicUrl }).eq("id", userId);
      if (upd.error) throw upd.error;
      const marker = "/staff-photos/";
      const previousPath = photoUrl?.includes(marker) ? photoUrl.split(marker)[1] : undefined;
      if (previousPath) await supabase.storage.from("staff-photos").remove([previousPath]);
      await qc.invalidateQueries({ queryKey: ["my-profile"] });
      await qc.invalidateQueries({ queryKey: ["profiles"] });
      toast.success("Photo saved");
    } catch (err) { toast.error((err as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <label className="mt-6 flex w-fit cursor-pointer items-center gap-4">
      <Avatar className="h-20 w-20">
        <AvatarImage src={photoUrl ?? undefined} alt={name ?? ""} className="object-cover" />
        <AvatarFallback className="text-lg">{initials}</AvatarFallback>
      </Avatar>
      <span className="text-sm text-primary underline">{busy ? "Uploading…" : photoUrl ? "Change photo" : "Add your photo"}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPick} disabled={busy} />
    </label>
  );
}
