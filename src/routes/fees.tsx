import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import feesPdf from "@/assets/home-intervention-fees-2026-2027.pdf.asset.json";

export const Route = createFileRoute("/fees")({
  head: () => ({
    meta: [
      { title: "Home Intervention Fees 2026–2027 | SM-International Rehabilitation Clinic" },
      { name: "description", content: "Assessment, termly home-based rehabilitation fees, payment options and clinic account details for 2026–2027." },
      { property: "og:title", content: "Home Intervention Fees 2026–2027" },
      { property: "og:description", content: "Fees structure for home-based rehabilitation at SM-International Rehabilitation Clinic." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FeesPage,
});

function Table({ title, head, rows }: { title: string; head: [string, string]; rows: [string, string, boolean?][] }) {
  const { t } = useLanguage();
  return (
    <section className="rounded-2xl border bg-card p-6">
      <h2 className="mb-4 text-lg font-bold text-primary">{t(title)}</h2>
      <table className="w-full text-sm">
        <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2">{t(head[0])}</th><th className="py-2 text-right">{t(head[1])}</th></tr></thead>
        <tbody>{rows.map(([a, b, total]) => (
          <tr key={a} className={`border-b last:border-0 ${total ? "font-bold" : ""}`}><td className="py-2">{t(a)}</td><td className="py-2 text-right">{t(b)}</td></tr>
        ))}</tbody>
      </table>
    </section>
  );
}

function FeesPage() {
  const { t } = useLanguage();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-16">
        <p className="font-semibold text-brand-green">{t("Fees structure")}</p>
        <h1 className="text-4xl font-extrabold text-primary">{t("Home intervention fees 2026–2027")}</h1>
        <Button asChild><a href={feesPdf.url} target="_blank" rel="noreferrer" download><Download className="mr-2 h-4 w-4" />{t("Download the official PDF")}</a></Button>
        <Table title="1. Initial assessment and registration" head={["Service", "Fee (RWF)"]} rows={[
          ["Initial rehabilitation assessment", "100,000"], ["Client registration and documentation", "Included"], ["Total assessment and registration fee", "100,000", true]]} />
        <p className="text-sm text-muted-foreground">{t("This fee is payable once, upon enrolment, before the intervention programme starts.")}</p>
        <Table title="2. Termly home-based rehabilitation fees" head={["Term", "Intervention fee (RWF)"]} rows={[
          ["Term 1", "950,000"], ["Term 2", "950,000"], ["Term 3", "950,000"], ["Term 4", "950,000"], ["Total annual intervention fees", "3,800,000", true]]} />
        <section className="rounded-2xl border bg-card p-6 text-sm space-y-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary"><FileText className="h-5 w-5" />{t("Payment options")}</h2>
          <p>{t("Monthly and termly instalments are accepted. A 2% discount applies to qualifying half-payment arrangements, and a 5% discount applies to full advance payment of the annual intervention fees.")}</p>
          <p><strong>{t("Clinic account")}:</strong> 4013100617183 — SM-INTERNATIONAL REHABILITATION Clinic</p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
