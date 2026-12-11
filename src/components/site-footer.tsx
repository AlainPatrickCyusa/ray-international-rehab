import { useLanguage } from "@/components/language-provider";
import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { CLINIC } from "@/lib/clinic";
import logoUrl from "@/assets/ray-rehab-logo.png";
const logo = { url: logoUrl };

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="mt-24 bg-brand-gradient text-primary-foreground dark:text-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <img src={logo.url} alt={CLINIC.short} width={699} height={540} loading="lazy" className="mb-4 h-28 w-auto rounded-lg" />
          <h3 className="text-xl font-bold">{t(CLINIC.name)}</h3>
          <p className="mt-3 text-sm opacity-85">{t(CLINIC.tagline)}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {CLINIC.location}</p>
          <a href={`tel:${CLINIC.phoneRaw}`} className="flex items-center gap-2 hover:underline"><Phone className="h-4 w-4" /> {CLINIC.phone}</a>
          <a href={`mailto:${CLINIC.email}`} className="flex items-center gap-2 hover:underline"><Mail className="h-4 w-4" /> {CLINIC.email}</a>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link to="/services" className="hover:underline">{t("Our services")}</Link>
          <Link to="/about" className="hover:underline">{t("About & founder")}</Link>
          <Link to="/announcements" className="hover:underline">{t("Announcements")}</Link>
          <Link to="/contact" className="hover:underline">{t("Book an appointment")}</Link>
        </div>
      </div>
      <div className="border-t border-current/15 py-4 text-center text-xs opacity-75">
        © {new Date().getFullYear()} {t(CLINIC.name)}. {t("All rights reserved.")}<Link to="/auth" aria-label={t("Team access")} className="ml-3 opacity-60 hover:opacity-100">{t("Team access")}</Link>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
