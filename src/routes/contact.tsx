import { useLanguage } from "@/components/language-provider";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Mail, Phone, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { CLINIC, SUPPORT_AREAS } from "@/lib/clinic";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Book an Appointment | Ray International Rehabilitation Clinic" },
      { name: "description", content: "Complete our online contact and intake form to request rehabilitation services in Kigali." },
      { property: "og:title", content: "Contact & Intake Form" },
      { property: "og:description", content: "Request an appointment with Ray International Rehabilitation Clinic." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
  errorComponent: ContactError,
});

function ContactError({ reset }: { reset: () => void }) {
  const { t } = useLanguage();
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-primary">{t("The booking page didn't load")}</h1>
      <p className="mt-2 text-muted-foreground">{t("Please try again, or call us at")} {CLINIC.phone}.</p>
      <Button className="mt-6" onClick={() => { reset(); window.location.reload(); }}>{t("Try again")}</Button>
    </main>
  );
}

const s = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : null));
const schema = z.object({
  referral_source: s(80),
  main_reason: z.string().trim().min(3, "Please tell us the main reason for contact").max(2000),
  full_name: z.string().trim().min(2, "Full name is required").max(150),
  preferred_name: s(100),
  date_of_birth: s(50),
  gender: s(40),
  address: s(250),
  phone: z.string().trim().min(6, "Phone number is required").max(40),
  email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")).transform((v) => v || null),
  contact_method: s(40),
  guardian_name: s(150),
  guardian_relationship: s(80),
  guardian_phone: s(40),
  guardian_email: s(255),
  emergency_name: s(150),
  emergency_relationship: s(80),
  emergency_phone: s(40),
  diagnosis: s(2000),
  school_workplace: s(200),
  preferred_times: s(200),
  location_format: s(40),
  signature_name: z.string().trim().min(2, "Please type your name to sign").max(150),
  consent: z.literal(true, { errorMap: () => ({ message: "Consent is required" }) }),
});

function Field({ label, name, type = "text", required, placeholder }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) {
  const { t } = useLanguage();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{t(label)}{required && <span className="text-destructive"> *</span>}</Label>
      <Input id={name} name={name} type={type} required={required} placeholder={placeholder} />
    </div>
  );
}

function Radios({ label, name, options }: { label: string; name: string; options: string[] }) {
  const { t } = useLanguage();
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{t(label)}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-secondary">
            <input type="radio" name={name} value={o} className="accent-[var(--primary)]" /> {t(o)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-6 sm:p-8">
      <h2 className="mb-5 flex items-center gap-3 text-lg font-bold text-primary">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">{n}</span>{title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function ContactPage() {
  const { t } = useLanguage();
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw: Record<string, unknown> = Object.fromEntries(fd.entries());
    raw["consent"] = fd.get("consent") === "on";
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      toast.error(t(parsed.error.issues[0]?.message ?? "Invalid input"));
      return;
    }
    const support_areas = fd.getAll("support_areas").map(String).slice(0, 20);
    setSending(true);
    const { error } = await supabase.from("intake_submissions").insert({ ...parsed.data, support_areas });
    setSending(false);
    if (error) {
      toast.error(t("Could not send your form. Please try again or call us."));
      return;
    }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-16">
        <p className="font-semibold text-brand-green">{t("Contact & intake form")}</p>
        <h1 className="mt-2 text-4xl font-extrabold text-primary">{t("Book an appointment")}</h1>
        <div className="mt-4 flex flex-wrap gap-4 text-muted-foreground">
          <a href={`tel:${CLINIC.phoneRaw}`} className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4" />{CLINIC.phone}</a>
          <a href={`mailto:${CLINIC.email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4" />{CLINIC.email}</a>
        </div>

        {done ? (
          <div className="mt-10 rounded-2xl border bg-card p-10 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-brand-green" />
            <h2 className="mt-4 text-2xl font-bold">{t("Thank you — your form has been received")}</h2>
            <p className="mt-2 text-muted-foreground">{t("Our team will review your request and contact you using your preferred method.")}</p>
            <Button className="mt-6" onClick={() => setDone(false)}>{t("Submit another form")}</Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-10 space-y-6">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="h-4 w-4 text-brand-green" />{t("Confidential client information — stored and shared securely.")}</p>
            <section className="rounded-2xl border bg-card p-6 sm:p-8 space-y-4">
              <Radios label={t("Referral source")} name="referral_source" options={["Parent/Guardian", "School", "Doctor", "Self", "Other"]} />
              <div className="space-y-1.5">
                <Label htmlFor="main_reason">{t("Main reason for contact")}<span className="text-destructive">*</span></Label>
                <Textarea id="main_reason" name="main_reason" required rows={3} maxLength={2000} />
              </div>
            </section>

            <Section n={1} title={t("Client / service user details")}>
              <Field label={t("Full name")} name="full_name" required />
              <Field label={t("Preferred name")} name="preferred_name" />
              <Field label={t("Date of birth / Age")} name="date_of_birth" />
              <Field label={t("Gender (optional)")} name="gender" />
              <Field label={t("Home address / Village")} name="address" />
              <Field label={t("Primary phone number")} name="phone" type="tel" required />
              <Field label={t("Email address")} name="email" type="email" />
              <div className="sm:col-span-2"><Radios label={t("Preferred contact method")} name="contact_method" options={["Phone", "WhatsApp", "Email", "Other"]} /></div>
            </Section>

            <Section n={2} title={t("Parent / guardian details (if applicable)")}>
              <Field label={t("Parent / Guardian name")} name="guardian_name" />
              <Field label={t("Relationship to client")} name="guardian_relationship" />
              <Field label={t("Phone number")} name="guardian_phone" type="tel" />
              <Field label={t("Email address")} name="guardian_email" type="email" />
            </Section>

            <Section n={3} title={t("Emergency contact")}>
              <Field label={t("Full name")} name="emergency_name" />
              <Field label={t("Relationship to client")} name="emergency_relationship" />
              <Field label={t("Phone number")} name="emergency_phone" type="tel" />
            </Section>

            <Section n={4} title={t("Referral and rehabilitation needs")}>
              <fieldset className="sm:col-span-2 space-y-2">
                <legend className="text-sm font-medium">{t("Areas of support requested")}</legend>
                <div className="flex flex-wrap gap-2">
                  {SUPPORT_AREAS.map((a) => (
                    <label key={a} className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm has-[:checked]:border-brand-green has-[:checked]:bg-accent">
                      <input type="checkbox" name="support_areas" value={a} /> {t(a)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="diagnosis">{t("Relevant diagnosis / medical information (if any)")}</Label>
                <Textarea id="diagnosis" name="diagnosis" rows={3} maxLength={2000} />
              </div>
              <Field label={t("Current school / workplace")} name="school_workplace" />
              <Field label={t("Preferred appointment days / times")} name="preferred_times" placeholder="e.g. Mon & Wed mornings" />
              <div className="sm:col-span-2"><Radios label={t("Preferred location / format")} name="location_format" options={["Clinic", "Home visit", "School visit", "Teleconsultation"]} /></div>
            </Section>

            <section className="rounded-2xl border bg-card p-6 sm:p-8 space-y-4">
              <label className="flex gap-3 text-sm">
                <input type="checkbox" name="consent" className="mt-1" required />
                <span>{t("I confirm that the information provided above is accurate to the best of my knowledge. I understand that this form records contact and initial service information and does not replace a full clinical assessment. I consent to being contacted using the method selected above about appointments and rehabilitation-related service coordination.")}</span>
              </label>
              <Field label={t("Client / Parent / Guardian name (signature)")} name="signature_name" required />
            </section>

            <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">{sending ? t("Sending…") : t("Submit intake form")}</Button>
          </form>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
