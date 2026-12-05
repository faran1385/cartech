import type { Locale } from "@/lib/i18n/config";
import { usePlayerStore } from "@/stores/player";

/** The subtitle language in use, or null while they are off or there are none. */
export function useCaptionLang(langs: Locale[], locale: Locale): Locale | null {
  const on = usePlayerStore((state) => state.captionsOn);
  const chosen = usePlayerStore((state) => state.captionLang);
  if (!on || langs.length === 0) return null;
  const preferred = chosen ?? locale;
  return langs.includes(preferred) ? preferred : langs[0];
}
