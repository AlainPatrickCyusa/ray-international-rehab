import { useLanguage } from "@/components/language-provider";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { redeemStaffCode } from "@/lib/staff-codes.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Doctor Sign In | SM-International Rehabilitation Clinic" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Secure sign in for clinic staff, therapists and administrators." },
      { property: "og:title", content: "Staff Login" },
      { property: "og:description", content: "Secure staff portal sign in." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot" | "code">("signin");
  const redeemFn = useServerFn(redeemStaffCode);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) navigate({ to: "/portal" }); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === "SIGNED_IN" && s) navigate({ to: "/portal" }); });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    setBusy(true);
    try {
      if (mode === "code") {
        const code = String(fd.get("code") ?? "").trim();
        const r = await redeemFn({ data: { email, code } });
        const { error } = await supabase.auth.verifyOtp({ token_hash: r.token_hash, type: "magiclink" });
        if (error) throw error;
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "signup") {
        const full_name = String(fd.get("full_name") ?? "").trim().slice(0, 150);
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth", data: { full_name } } });
        if (error) throw error;
        toast.success(t("Check your email to confirm your account. An admin will then grant you access."));
        setMode("signin");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        toast.success(t("Password reset link sent to your email."));
        setMode("signin");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) toast.error(String(r.error.message ?? r.error));
  };

  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-soft">
          <ShieldCheck className="mb-4 h-9 w-9 text-brand-green" />
          <h1 className="text-2xl font-bold text-primary">
            {mode === "signin" ? t("Doctor sign in") : mode === "signup" ? t("Request staff access") : mode === "code" ? t("Sign in with code") : t("Reset password")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("For doctors, therapists and administrators of the clinic.")}</p>
          <p className="mt-3 text-sm text-muted-foreground">{t("Staff access requires administrator approval.")}</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5"><Label htmlFor="full_name">{t("Full name")}</Label><Input id="full_name" name="full_name" required /></div>
            )}
            <div className="space-y-1.5"><Label htmlFor="email">{t("Email")}</Label><Input id="email" name="email" type="email" required /></div>
            {mode === "code" && (
              <div className="space-y-1.5"><Label htmlFor="code">{t("Verification code")}</Label><Input id="code" name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} required /></div>
            )}
            {(mode === "signin" || mode === "signup") && (
              <div className="space-y-1.5"><Label htmlFor="password">{t("Password")}</Label><Input id="password" name="password" type="password" minLength={6} required /></div>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? t("Please wait…") : mode === "signin" ? t("Sign in") : mode === "signup" ? t("Create account") : mode === "code" ? t("Sign in with code") : t("Send reset link")}
            </Button>
          </form>
          {(mode === "signin" || mode === "signup") && (
            <>
              <div className="my-4 text-center text-xs text-muted-foreground">{t("or")}</div>
              <Button variant="outline" className="w-full" onClick={google}>{t("Continue with Google")}</Button>
            </>
          )}
          <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
            {mode === "signin" ? (
              <>
                <Button variant="link" className="h-auto p-0" onClick={() => setMode("signup")}>{t("Request staff access")}</Button>
                <Button variant="link" className="h-auto p-0" onClick={() => setMode("forgot")}>{t("Forgot password?")}</Button>
                <Button variant="link" className="h-auto p-0" onClick={() => setMode("code")}>{t("I have a verification code")}</Button>
              </>
            ) : (
              <Button variant="link" className="h-auto p-0" onClick={() => setMode("signin")}>{t("Back to sign in")}</Button>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
