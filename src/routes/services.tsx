import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SERVICES } from "@/lib/clinic";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services | Ray International Rehab" },
      { name: "description", content: "Occupational, speech and physiotherapy, psychology, autism support, special needs education and teletherapy." },
      { property: "og:title", content: "Rehabilitation services in Kigali | Ray International Rehab" },
      { property: "og:description", content: "Ten multidisciplinary programs for children, adults and families." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { t } = useLanguage();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <p className="font-semibold text-brand-green">{t("Multidisciplinary care")}</p>
        <h1 className="mt-2 text-4xl font-extrabold text-primary sm:text-5xl">{t("Our services")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{t("Evidence-based therapeutic and educational approaches that improve independence, inclusion, wellbeing and quality of life.")}</p>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SERVICES.map((s) => (
            <article id={s.slug} key={s.slug} className="scroll-mt-28 rounded-2xl border bg-card p-7">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"><s.icon className="h-6 w-6" /></div>
                <h2 className="text-xl font-bold">{t(s.title)}</h2>
              </div>
              <p className="mt-3 text-muted-foreground">{t(s.summary)}</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {s.items.map((i) => (
                  <li key={i} className="flex gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" />{t(i)}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Button asChild size="lg"><Link to="/contact">{t("Request a service")}</Link></Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
