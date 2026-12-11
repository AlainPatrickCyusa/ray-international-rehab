import { useLanguage } from "@/components/language-provider";
import { useEffect, useState } from "react";
import logoUrl from "@/assets/ray-rehab-logo.png";
const logo = { url: logoUrl };
import { CLINIC } from "@/lib/clinic";

const SEEN_KEY = "sm-intro-seen";

export function SiteIntro() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem(SEEN_KEY)) return;
    sessionStorage.setItem(SEEN_KEY, "1");
    setVisible(true);
    document.documentElement.style.overflow = "hidden";
    const leave = setTimeout(() => setLeaving(true), 2300);
    const done = setTimeout(() => {
      setVisible(false);
      document.documentElement.style.overflow = "";
    }, 2950);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (!visible) return null;
  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-brand-gradient ${leaving ? "liquid-intro-exit" : ""}`}
    >
      <div className="relative flex h-64 w-64 items-center justify-center">
        <div className="liquid-intro-ring absolute inset-0 rounded-full border-2 border-brand-green/60" />
        <div className="liquid-intro-ring absolute inset-0 rounded-full bg-brand-green/20 [animation-delay:.45s]" />
        <div className="liquid-intro-ring absolute inset-0 rounded-full border border-primary-foreground/30 [animation-delay:.9s]" />
        <div className="liquid-intro-logo relative flex items-center justify-center rounded-3xl intro-surface p-4 shadow-soft">
          <img src={logo.url} alt="" width={699} height={540} className="h-36 w-auto rounded-lg" />
        </div>
      </div>
      <p className="liquid-intro-text mt-8 font-display text-xs font-bold uppercase text-primary-foreground sm:text-sm">
        {t(CLINIC.tagline)}
      </p>
    </div>
  );
}
