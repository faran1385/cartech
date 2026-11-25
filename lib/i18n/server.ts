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

const landingContent = {
  en: () => import("@/messages/landing.en.json").then((m) => m.default),
  fa: () => import("@/messages/landing.fa.json").then((m) => m.default),
};

export type LandingContent = Awaited<ReturnType<(typeof landingContent)["en"]>>;

/**
 * All landing page copy (placeholders included) for one language, with the
 * brand name filled in. Edit messages/landing.*.json to change the text.
 */
export async function getLandingContent(
  locale: Locale,
): Promise<LandingContent> {
  const [content, dict] = await Promise.all([
    landingContent[locale](),
    getDictionary(locale),
  ]);
  return JSON.parse(
    JSON.stringify(content).replaceAll(
      "{brand}",
      JSON.stringify(dict.brand.name).slice(1, -1),
    ),
  ) as LandingContent;
}
