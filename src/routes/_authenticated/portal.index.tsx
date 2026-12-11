import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Inbox, Users, CheckCircle2, CalendarClock, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import MyAttendance from "@/components/MyAttendance";

export const Route = createFileRoute("/_authenticated/portal/")({
  head: () => ({ meta: [
    { title: "Clinic overview | Ray International Rehab" }, { name: "description", content: "Private clinic activity and staff workspace." },
    { property: "og:title", content: "Clinic overview | Ray International Rehab" }, { property: "og:description", content: "Patient records and clinical reports overview." },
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
          <div key={c.label} className="rounded-2xl border bg-card p-6">
            <c.icon className="h-6 w-6 text-brand-green" />
            <p className="mt-4 text-3xl font-bold">{c.value ?? "–"}</p>
            <p className="text-sm text-muted-foreground">{t(c.label)}</p>
          </div>
        ))}
      </div>
      <Activity userId={user?.id} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="outline"><Link to="/portal/profile">{t("Complete my identity")}</Link></Button>
        <Button asChild><Link to="/portal/patients">{t("Record a patient")}</Link></Button>
        <Button asChild variant="outline"><Link to="/portal/reports">{t("Write a report")}</Link></Button>
        {isAdmin && <Button asChild variant="secondary"><Link to="/portal/admin">{t("Open admin center")}</Link></Button>}
      </div>
      {!isAdmin && <div className="mt-8"><MyAttendance /></div>}
    </div>
  );
}

function Activity({ userId }: { userId: string | undefined }) {
  const { t } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);
  const { data } = useQuery({
    queryKey: ["dashboard-activity", userId],
    enabled: !!userId,
    queryFn: async () => {
      const [f, r, m] = await Promise.all([
        supabase.from("patients").select("id, full_name, follow_up_date").gte("follow_up_date", today).order("follow_up_date").limit(5),
        supabase.from("reports").select("id, title, status, created_at").eq("author_id", userId!).order("created_at", { ascending: false }).limit(5),
        supabase.from("staff_messages").select("*").is("recipient_id", null).order("created_at", { ascending: false }).limit(5),
      ]);
      return { followUps: f.data ?? [], reports: r.data ?? [], messages: (m.data ?? []) as { id: string; body?: string; content?: string; created_at: string }[] };
    },
  });
  const Panel = ({ icon: Icon, title, to, children }: { icon: typeof Users; title: string; to: "/portal/patients" | "/portal/reports" | "/portal/messages"; children: React.ReactNode }) => (
    <div className="rounded-2xl border bg-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-primary"><Icon className="h-5 w-5 text-brand-green" />{t(title)}</h2>
        <Link to={to} className="text-sm text-primary underline-offset-4 hover:underline">{t("View all")}</Link>
      </div>
      <ul className="space-y-2 text-sm">{children}</ul>
    </div>
  );
  const empty = <li className="text-muted-foreground">{t("Nothing yet")}</li>;
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-3">
      <Panel icon={CalendarClock} title="Upcoming follow-ups" to="/portal/patients">
        {data?.followUps.length ? data.followUps.map((p) => (
          <li key={p.id} className="flex justify-between gap-2"><span>{p.full_name}</span><span className="text-muted-foreground">{p.follow_up_date}</span></li>
        )) : empty}
      </Panel>
      <Panel icon={FileText} title="My recent reports" to="/portal/reports">
        {data?.reports.length ? data.reports.map((r) => (
          <li key={r.id} className="flex justify-between gap-2"><span className="truncate">{r.title}</span><span className="shrink-0 text-muted-foreground">{t(r.status)}</span></li>
        )) : empty}
      </Panel>
      <Panel icon={MessageSquare} title="Latest team messages" to="/portal/messages">
        {data?.messages.length ? data.messages.map((m) => (
          <li key={m.id} className="truncate">{m.body ?? m.content}</li>
        )) : empty}
      </Panel>
    </div>
  );
}
