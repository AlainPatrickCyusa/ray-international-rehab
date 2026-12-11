import { useLanguage } from "@/components/language-provider";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set New Password | Ray International Rehab" },
      { name: "description", content: "Choose a new password for your staff account." },
      { property: "og:title", content: "Set new password | Ray International Rehab" },
      { property: "og:description", content: "Reset your staff portal password." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t("Password updated"));
    navigate({ to: "/portal" });
  };
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border bg-card p-8">
        <h1 className="text-2xl font-bold text-primary">{t("Set a new password")}</h1>
        <div className="space-y-1.5"><Label htmlFor="password">{t("New password")}</Label><Input id="password" name="password" type="password" minLength={6} required /></div>
        <Button className="w-full" disabled={busy}>{t("Update password")}</Button>
      </form>
    </main>
  );
}
