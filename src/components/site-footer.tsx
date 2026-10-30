import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { CLINIC } from "@/lib/clinic";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-brand-gradient text-primary-foreground dark:text-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <h3 className="text-xl font-bold">{CLINIC.name}</h3>
          <p className="mt-3 text-sm opacity-85">{CLINIC.tagline}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {CLINIC.location}</p>
          <a href={`tel:${CLINIC.phoneRaw}`} className="flex items-center gap-2 hover:underline"><Phone className="h-4 w-4" /> {CLINIC.phone}</a>
          <a href={`mailto:${CLINIC.email}`} className="flex items-center gap-2 hover:underline"><Mail className="h-4 w-4" /> {CLINIC.email}</a>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link to="/services" className="hover:underline">Our services</Link>
          <Link to="/about" className="hover:underline">About & founder</Link>
          <Link to="/contact" className="hover:underline">Book an appointment</Link>
        </div>
      </div>
      <div className="border-t border-current/15 py-4 text-center text-xs opacity-75">
        © {new Date().getFullYear()} {CLINIC.name}. All rights reserved.<Link to="/auth" aria-label="Team access" className="ml-3 opacity-60 hover:opacity-100">Team access</Link>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
