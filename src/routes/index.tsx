import { useLanguage } from "@/components/language-provider";
import { SiteIntro } from "@/components/site-intro";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake, Award, Handshake, Sparkles, Phone } from "lucide-react";
import founderImg from "@/assets/founder-suit.jpg";
const founder = { url: founderImg };
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CLINIC, SERVICES } from "@/lib/clinic";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ray International Rehab | Kigali, Rwanda" },
      { name: "description", content: "Ray International Rehabilitation Clinic offers occupational therapy, speech therapy, physiotherapy, psychology and special needs education in Kigali." },
      { property: "og:title", content: "Ray International Rehab" },
      { property: "og:description", content: "Restoring Abilities. Inspiring Lives. Building Futures." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const VALUES = [
  { icon: HeartHandshake, title: "Compassionate", text: "We care deeply about every life." },
  { icon: Award, title: "Expert", text: "Evidence-based therapies delivered with excellence." },
  { icon: Handshake, title: "Collaborative", text: "Working together for meaningful outcomes." },
  { icon: Sparkles, title: "Empowering", text: "Equipping individuals to reach their full potential." },
];

function Index() {
  const { t } = useLanguage();
  return (
    <>
      <SiteIntro />
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="liquid-blob absolute -left-24 -top-24 h-96 w-96 bg-primary/25" />
            <div className="liquid-blob absolute right-0 top-1/3 h-[28rem] w-[28rem] bg-brand-green/25 [animation-delay:-6s]" />
            <div className="liquid-blob absolute bottom-0 left-1/3 h-72 w-72 bg-accent [animation-delay:-12s]" />
          </div>
          <div className="liquid-rise mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{t("Kigali, Rwanda · Children, adults & families")}</span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight text-primary sm:text-5xl lg:text-6xl">{t("Restoring abilities.")}<span className="text-brand-green">{t("Inspiring lives.")}</span>{t("Building futures.")}</h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t("Multidisciplinary rehabilitation, therapy, special needs education and mental health support — delivered with compassion, in clinic, at home, at school or online.")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg"><Link to="/contact">{t("Book an appointment")}<ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
                <Button asChild size="lg" variant="outline"><a href={`tel:${CLINIC.phoneRaw}`}><Phone className="mr-1 h-4 w-4" /> {CLINIC.phone}</a></Button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 liquid-frame bg-brand-gradient opacity-90 rotate-2" />
              <img src={founder.url} alt={`${CLINIC.founder}, founder`} className="liquid-frame relative aspect-[4/4.3] w-full object-cover shadow-soft" />
              <div className="absolute -bottom-6 left-6 rounded-xl bg-card p-4 shadow-soft">
                <p className="font-display font-bold">{CLINIC.founder}</p>
                <p className="text-sm text-muted-foreground">{t(CLINIC.founderTitle)}</p>
              </div>
            </div>
          </div>
          <svg aria-hidden viewBox="0 0 2880 80" preserveAspectRatio="none" className="liquid-wave block h-16 w-[200%] fill-secondary">
            <path d="M0 40 C240 0 480 80 720 40 S1200 0 1440 40 S1920 80 2160 40 S2640 0 2880 40 V80 H0Z" />
          </svg>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="liquid-hover rounded-2xl border bg-card p-6 hover:-translate-y-1 hover:shadow-soft">
                <v.icon className="h-9 w-9 text-brand-green" />
                <h3 className="mt-4 text-lg font-bold text-primary">{t(v.title)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t(v.text)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-brand-green">{t("What we do")}</p>
              <h2 className="mt-2 text-3xl font-bold text-primary sm:text-4xl">{t("Our services")}</h2>
            </div>
            <Button asChild variant="outline"><Link to="/services">{t("View all services")}</Link></Button>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.slice(0, 6).map((s) => (
              <Link key={s.slug} to="/services" hash={s.slug} className="liquid-hover group rounded-2xl border bg-card p-6 hover:-translate-y-1 hover:shadow-soft">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold">{t(s.title)}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t(s.summary)}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4">
          <div className="liquid-frame relative overflow-hidden bg-brand-gradient p-10 text-primary-foreground dark:text-foreground md:p-14">
            <h2 className="text-3xl font-bold">{t("Ready to take the first step?")}</h2>
            <p className="mt-3 max-w-2xl opacity-90">{t("Fill in our contact & intake form online. Our team reviews every request and will reach out using your preferred contact method.")}</p>
            <Button asChild size="lg" variant="secondary" className="mt-6"><Link to="/contact">{t("Start intake form")}</Link></Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
