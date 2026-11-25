import { Languages } from "lucide-react";
import { useLanguage } from "./language-provider";
import { parseLanguage } from "@/lib/language";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  return <Select value={language} onValueChange={(value) => setLanguage(parseLanguage(value))}>
    <SelectTrigger aria-label="Language / Langue / Ururimi" className="w-auto min-w-28 gap-2 bg-background">
      <Languages className="h-4 w-4 shrink-0" /><SelectValue />
    </SelectTrigger>
    <SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="fr">Français</SelectItem><SelectItem value="rw">Kinyarwanda</SelectItem></SelectContent>
  </Select>;
}