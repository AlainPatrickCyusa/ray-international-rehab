export const LANGUAGES = ["en", "fr", "rw"] as const;
export type Language = (typeof LANGUAGES)[number];
export function parseLanguage(value: unknown): Language {
  return value === "fr" || value === "rw" ? value : "en";
}