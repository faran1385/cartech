export const locales = ["en", "fa"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Each language written in itself, for language pickers. */
export const localeNames: Record<Locale, string> = {
  en: "English",
  fa: "فارسی",
};

const rtlLocales: readonly Locale[] = ["fa"];

export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function getDir(locale: Locale): "rtl" | "ltr" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}

/** Builds a locale-prefixed path: localizedHref("fa", "/courses") -> "/fa/courses" */
export function localizedHref(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}
