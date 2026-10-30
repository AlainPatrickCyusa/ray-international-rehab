import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, Target, Users } from "lucide-react";
import founderImg from "@/assets/founder-suit.jpg";
const founder = { url: founderImg };
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CLINIC } from "@/lib/clinic";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & Founder | SM-International Rehabilitation Clinic" },
      { name: "description", content: "Our vision, mission and founder Mr. Samuel MBYAYINGABO, Senior Occupational Therapist." },
      { property: "og:title", content: "About SM-International Rehabilitation Clinic" },
      { property: "og:description", content: "Meet our founder and learn about our mission in Rwanda." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const OBJECTIVES = [
  "Provide professional rehabilitation and therapy services to children and adults.",
  "Support individuals with disabilities and developmental disorders through inclusive interventions.",
  "Promote mental health awareness and psychological wellbeing.",
  "Improve communication, learning, and functional independence.",
  "Provide family-centered therapeutic support.",
  "Promote inclusive education and special needs orientation.",
  "Expand access through teletherapy and community outreach.",
  "Offer recreational and after-school developmental programs.",
];

const TEAM = ["Occupational Therapists", "Speech & Language Therapists", "Physiotherapists", "Psychologists", "Special Needs Educators", "Counselors", "Therapy Assistants", "Administrative Staff"];

function About() {
  const { t } = useLanguage();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <img src={founder.url} alt={CLINIC.founder} className="w-full rounded-3xl object-cover shadow-soft" />
          <div>
            <p className="font-semibold text-brand-green">{t("Meet our founder")}</p>
            <h1 className="mt-2 text-4xl font-extrabold text-primary">{CLINIC.founder}</h1>
            <p className="mt-1 text-lg font-medium text-muted-foreground">{t(CLINIC.founderTitle)}</p>
            <p className="mt-6 text-lg leading-relaxed">
              SM-International Rehab was founded to bridge the gap in inclusive rehabilitation and mental health services in Rwanda and beyond.
              Under Mr. Samuel's leadership, the clinic brings together occupational therapy, speech and language therapy, physiotherapy,
              psychology and special needs education under one roof — so that every child, adolescent, adult and family receives
              coordinated, compassionate care.
            </p>
            <p className="mt-4 italic text-primary">{t("\"Together for inclusion and independence.\"")}</p>
          </div>
        </section>

        <section className="mt-20 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-8">
            <Eye className="h-8 w-8 text-brand-green" />
            <h2 className="mt-4 text-2xl font-bold text-primary">{t("Vision")}</h2>
            <p className="mt-2 text-muted-foreground">To become a leading international rehabilitation and inclusive intervention center that promotes independence, mental wellness, inclusion, and holistic development for individuals with special needs and rehabilitation challenges.</p>
          </div>
          <div className="rounded-2xl border bg-card p-8">
            <Target className="h-8 w-8 text-brand-green" />
            <h2 className="mt-4 text-2xl font-bold text-primary">{t("Mission")}</h2>
            <p className="mt-2 text-muted-foreground">To provide high-quality, affordable, and professional rehabilitation, therapy, educational support, and mental health services through multidisciplinary interventions that empower individuals, families, schools, and communities.</p>
          </div>
        </section>

        <section className="mt-16 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-primary">{t("Our objectives")}</h2>
            <ol className="mt-4 space-y-3">
              {OBJECTIVES.map((o, i) => (
                <li key={t(o)} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">{i + 1}</span>{t(o)}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-primary"><Users className="h-6 w-6" />{t("Our team")}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {TEAM.map((t) => <span key={t(t)} className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">{t(t)}</span>)}
            </div>
            <p className="mt-6 text-muted-foreground">{t("All professionals operate within the ethical and professional standards required in Rwanda.")}</p>
            <Button asChild className="mt-6"><Link to="/contact">{t("Get in touch")}</Link></Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
