import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Inbox, Users, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/portal/")({
  head: () => ({ meta: [
    { title: "Clinic overview | SM-International Rehab" }, { name: "description", content: "Private clinic activity and staff workspace." },
    { property: "og:title", content: "Clinic overview | SM-International Rehab" }, { property: "og:description", content: "Patient records and clinical reports overview." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: Overview,
});

function count(table: "patients" | "reports" | "intake_submissions", filter?: [string, string]) {
  let q = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter) q = q.eq(filter[0], filter[1]);
  return q.then((r) => r.count ?? 0);
}

function Overview() {
  const { t } = useLanguage();
  const { user, isAdmin } = useAuth();
  const { data } = useQuery({
    queryKey: ["overview", user?.id, isAdmin],
    queryFn: async () => ({
      patients: await count("patients"),
      reports: await count("reports"),
      pendingReports: await count("reports", ["status", "submitted"]),
      newIntakes: await count("intake_submissions", ["status", "new"]),
    }),
  });

  const cards = [
    { label: "Patients on record", value: data?.patients, icon: Users },
    { label: isAdmin ? "Total reports" : "Reports I've sent", value: data?.reports, icon: FileText },
    { label: "Awaiting admin review", value: data?.pendingReports, icon: CheckCircle2 },
    { label: "New intake requests", value: data?.newIntakes, icon: Inbox },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-primary">{t("Welcome back")}</h1>
      <p className="text-muted-foreground">{user?.email}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={t(c.label)} className="rounded-2xl border bg-card p-6">
            <c.icon className="h-6 w-6 text-brand-green" />
            <p className="mt-4 text-3xl font-bold">{c.value ?? "–"}</p>
            <p className="text-sm text-muted-foreground">{t(c.label)}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="outline"><Link to="/portal/profile">{t("Complete my identity")}</Link></Button>
        <Button asChild><Link to="/portal/patients">{t("Record a patient")}</Link></Button>
        <Button asChild variant="outline"><Link to="/portal/reports">{t("Write a report")}</Link></Button>
        {isAdmin && <Button asChild variant="secondary"><Link to="/portal/admin">{t("Open admin center")}</Link></Button>}
      </div>
    </div>
  );
}
