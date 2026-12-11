import { useLanguage } from "@/components/language-provider";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import logoUrl from "@/assets/ray-rehab-logo.png";
const logo = { url: logoUrl };
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { LanguageSwitcher } from "./language-switcher";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About & Founder" },
  { to: "/announcements", label: "Announcements" },
  { to: "/contact", label: "Book / Intake" },
] as const;

export function SiteHeader() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-1">
          <img src={logo.url} alt="Ray International Rehab" width={699} height={540} className="h-16 w-auto shrink-0 rounded-md" />
        <span className="hidden max-w-32 text-xs font-bold sm:block leading-tight text-primary sm:max-w-40 sm:text-sm">Ray International Rehab</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              activeProps={{ className: "text-primary bg-secondary" }}>
              {t(n.label)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button asChild className="hidden sm:inline-flex">
            {user ? <Link to="/portal">{t("Clinical workspace")}</Link> : <Link to="/auth">{t("Doctor login")}</Link>}
          </Button>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label={t("Menu")}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col border-t px-4 py-3 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-2 font-medium">{t(n.label)}</Link>
          ))}
          {user
            ? <Link to="/portal" onClick={() => setOpen(false)} className="py-2 font-medium text-primary">{t("Clinical workspace")}</Link>
            : <Link to="/auth" onClick={() => setOpen(false)} className="py-2 font-medium text-primary">{t("Doctor login")}</Link>}
        </nav>
      )}
    </header>
  );
}
