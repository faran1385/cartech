import "server-only";
import { locale as localeParam } from "next/root-params";
import { defaultLocale, isLocale, type Locale } from "./config";

const dictionaries = {
  en: () => import("@/messages/en.json").then((m) => m.default),
  fa: () => import("@/messages/fa.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["en"]>>;

/** Current locale from the [locale] root segment. Server Components only. */
export async function getLocale(): Promise<Locale> {
  const raw = await localeParam();
  return isLocale(raw) ? raw : defaultLocale;
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
