import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { ClipboardList, FileText, LayoutDashboard, LogOut, ShieldCheck, Users, Clock, UserRound, MessageSquare, Megaphone } from "lucide-react";
import logoUrl from "@/assets/ray-rehab-logo.png";
const logo = { url: logoUrl };
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useMessageAlerts, useUnreadMessages } from "@/hooks/use-message-notifications";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";

export const Route = createFileRoute("/_authenticated/portal")({
  head: () => ({
    meta: [
      { title: "Staff Portal | Ray International Rehab" },
      { name: "description", content: "Patient records, clinical reports and administration." },
      { property: "og:title", content: "Staff Portal | Ray International Rehab" },
      { property: "og:description", content: "Clinic staff workspace." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PortalLayout,
});

function PortalLayout() {
  const { t } = useLanguage();
  const { user, isAdmin, isTeam, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const unread = useUnreadMessages(user?.id, isTeam);
  useMessageAlerts(user?.id, isTeam, { title: t("New message"), open: t("Open"), team: t("Whole team") }, () => navigate({ to: "/portal/messages" }));
  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: "/" }); };

  const links = [
    { to: "/portal", label: "Overview", icon: LayoutDashboard, exact: true },
    { to: "/portal/patients", label: "Patients", icon: Users },
    { to: "/portal/reports", label: "My reports", icon: FileText },
    { to: "/portal/messages", label: "Messages", icon: MessageSquare },
    ...(isAdmin ? [{ to: "/portal/admin", label: "Admin center", icon: ShieldCheck }, { to: "/announcements", label: "Announcements", icon: Megaphone }] : []),
  ] as const;

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b bg-sidebar lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="rounded-lg bg-card px-2 py-1 dark:bg-foreground"><img src={logo.url} alt="Ray International Rehab" width={699} height={540} className="h-20 w-auto rounded-md" /></Link>
          <ThemeToggle />
        </div>
        <div className="px-4 pb-2"><p className="text-sm font-bold text-primary">{t("Ray International Rehab Clinical Workspace")}</p><p className="text-xs text-muted-foreground">{t("Patients, reports and files")}</p></div>
        <div className="px-4 pb-4"><LanguageSwitcher /></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
          {isTeam && links.map((l) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: "exact" in l }}
              className="flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" }}>
              <l.icon className="h-4 w-4" /> {t(l.label)}
              {l.to === "/portal/messages" && unread.total > 0 && <span aria-label={t("Unread")} className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-white">{unread.total > 99 ? "99+" : unread.total}</span>}
            </Link>
          ))}
        </nav>
        <div className="px-3 pb-3"><Button asChild variant="outline" className="w-full justify-start"><Link to="/portal/profile"><UserRound className="mr-2 h-4 w-4" />{t("My clinical identity")}</Link></Button></div>
        <div className="hidden p-4 lg:absolute lg:bottom-0 lg:block lg:w-full">
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          <p className="text-xs font-semibold text-brand-green">{isAdmin ? t("Administrator") : isTeam ? t("Clinical staff") : t("Pending access")}</p>
          <Button variant="outline" size="sm" className="mt-3 w-full" onClick={signOut}><LogOut className="mr-2 h-4 w-4" />{t("Sign out")}</Button>
        </div>
      </aside>
      <main className="p-4 sm:p-8">
        <div className="mb-4 flex justify-end lg:hidden"><Button variant="outline" size="sm" onClick={signOut}><LogOut className="mr-2 h-4 w-4" />{t("Sign out")}</Button></div>
        {loading ? (
          <p className="text-muted-foreground">{t("Loading…")}</p>
        ) : isTeam || location.pathname === "/portal/profile" ? (
          <Outlet />
        ) : (
          <div className="mx-auto mt-20 max-w-lg rounded-2xl border bg-card p-10 text-center">
            <Clock className="mx-auto h-12 w-12 text-brand-green" />
            <h1 className="mt-4 text-2xl font-bold">{t("Awaiting approval")}</h1>
            <p className="mt-2 text-muted-foreground">{t("Your account has been created. An administrator must grant you staff access before you can view patients and submit reports.")} ({user?.email})</p>
          </div>
        )}
      </main>
    </div>
  );
}

export { ClipboardList };
