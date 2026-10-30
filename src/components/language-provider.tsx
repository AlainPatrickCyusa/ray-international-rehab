import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { parseLanguage, type Language } from "@/lib/language";
import { translations } from "@/lib/translations";

const LanguageContext = createContext({ language: "en" as Language, setLanguage: (_language: Language) => {}, t: (text: string) => text });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    try { setLanguage(parseLanguage(localStorage.getItem("sm-language"))); } catch { /* Storage may be disabled. */ }
  }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const changeLanguage = (next: Language) => {
    setLanguage(next);
    try { localStorage.setItem("sm-language", next); } catch { /* The selection still works without persistence. */ }
  };
  const t = (text: string): string => language === "en" ? text : translations[text.replace(/\s+/g, " ").trim()]?.[language === "fr" ? 0 : 1] ?? text;
  return <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { return useContext(LanguageContext); }