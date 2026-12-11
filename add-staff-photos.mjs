// Adds staff profile pictures to the Ray International Rehab project.
// Run from the project root:   node add-staff-photos.mjs
import fs from "node:fs";

function patch(file, steps) {
  if (!fs.existsSync(file)) { console.error("NOT FOUND: " + file + "  (run this from the project root folder)"); process.exit(1); }
  let src = fs.readFileSync(file, "utf8");
  if (src.includes("photo_url") || src.includes("PhotoUploader")) { console.log("Already patched, skipping: " + file); return false; }
  for (const [find, replace, all] of steps) {
    if (!src.includes(find)) { console.error("Could not find the expected text in " + file + ":\n  " + find + "\nNothing was changed in this file."); process.exit(1); }
    src = all ? src.split(find).join(replace) : src.replace(find, () => replace);
  }
  fs.writeFileSync(file, src);
  console.log("Patched: " + file);
  return true;
}

// 1) types
patch("src/integrations/supabase/types.ts", [
  ["license_number: string | null", "license_number: string | null\n          photo_url: string | null"],
  ["license_number?: string | null", "license_number?: string | null\n          photo_url?: string | null", true],
]);

// 2) my clinical identity page: each member uploads their own photo
const uploader = String.raw`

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
      if (photoUrl?.includes(marker)) await supabase.storage.from("staff-photos").remove([photoUrl.split(marker)[1]]);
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
`;
const avatarImport = 'import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";\n';

const profilePatched = patch("src/routes/_authenticated/portal.profile.tsx", [
  ['import { Button } from "@/components/ui/button";\n', 'import { Button } from "@/components/ui/button";\n' + avatarImport],
  ['<p className="mt-2 text-muted-foreground">{user?.email}</p>',
   '<p className="mt-2 text-muted-foreground">{user?.email}</p>\n    {user && <PhotoUploader userId={user.id} name={profile?.full_name ?? null} photoUrl={profile?.photo_url ?? null} />}'],
]);
if (profilePatched) fs.appendFileSync("src/routes/_authenticated/portal.profile.tsx", uploader);

// 3) admin table: admin sees everyone's photo
patch("src/routes/_authenticated/portal.admin.tsx", [
  ['import { Badge } from "@/components/ui/badge";\n', 'import { Badge } from "@/components/ui/badge";\n' + avatarImport],
  ['<thead className="bg-muted text-left"><tr><th className="p-3">{t("Name")}</th>',
   '<thead className="bg-muted text-left"><tr><th className="p-3">{t("Photo")}</th><th className="p-3">{t("Name")}</th>'],
  ['<tr key={p.id} className="border-t">',
   '<tr key={p.id} className="border-t">\n              <td className="p-3"><Avatar className="h-10 w-10"><AvatarImage src={p.photo_url ?? undefined} alt={p.full_name ?? ""} className="object-cover" /><AvatarFallback>{(p.full_name || p.email || "?").slice(0, 2).toUpperCase()}</AvatarFallback></Avatar></td>'],
]);

console.log("\nDone. Now commit and push to GitHub.");
