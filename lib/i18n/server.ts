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

const coursesContent = {
  en: () => import("@/messages/courses.en.json").then((m) => m.default),
  fa: () => import("@/messages/courses.fa.json").then((m) => m.default),
};

export type CoursesContent = Awaited<ReturnType<(typeof coursesContent)["en"]>>;

const authContent = {
  en: () => import("@/messages/auth.en.json").then((m) => m.default),
  fa: () => import("@/messages/auth.fa.json").then((m) => m.default),
};

export type AuthContent = Awaited<ReturnType<(typeof authContent)["en"]>>;

const profileContent = {
  en: () => import("@/messages/profile.en.json").then((m) => m.default),
  fa: () => import("@/messages/profile.fa.json").then((m) => m.default),
};

export type ProfileContent = Awaited<ReturnType<(typeof profileContent)["en"]>>;

const certificateContent = {
  en: () => import("@/messages/certificate.en.json").then((m) => m.default),
  fa: () => import("@/messages/certificate.fa.json").then((m) => m.default),
};

export type CertificateContent = Awaited<
  ReturnType<(typeof certificateContent)["en"]>
>;

const basketContent = {
  en: () => import("@/messages/basket.en.json").then((m) => m.default),
  fa: () => import("@/messages/basket.fa.json").then((m) => m.default),
};

export type BasketContent = Awaited<ReturnType<(typeof basketContent)["en"]>>;

const courseContent = {
  en: () => import("@/messages/course.en.json").then((m) => m.default),
  fa: () => import("@/messages/course.fa.json").then((m) => m.default),
};

export type CourseContent = Awaited<ReturnType<(typeof courseContent)["en"]>>;

const watchContent = {
  en: () => import("@/messages/watch.en.json").then((m) => m.default),
  fa: () => import("@/messages/watch.fa.json").then((m) => m.default),
};

export type WatchContent = Awaited<ReturnType<(typeof watchContent)["en"]>>;

const examContent = {
  en: () => import("@/messages/exam.en.json").then((m) => m.default),
  fa: () => import("@/messages/exam.fa.json").then((m) => m.default),
};

export type ExamContent = Awaited<ReturnType<(typeof examContent)["en"]>>;

/** Replaces {brand} in every string of a content file. */
async function withBrand<T>(content: T, locale: Locale): Promise<T> {
  const dict = await getDictionary(locale);
  return JSON.parse(
    JSON.stringify(content).replaceAll(
      "{brand}",
      JSON.stringify(dict.brand.name).slice(1, -1),
    ),
  ) as T;
}

/** Course list copy. Edit messages/courses.*.json to change the text. */
export async function getCoursesContent(
  locale: Locale,
): Promise<CoursesContent> {
  return withBrand(await coursesContent[locale](), locale);
}

/** Course page and its comments: messages/course.*.json. */
export async function getCourseContent(locale: Locale): Promise<CourseContent> {
  return withBrand(await courseContent[locale](), locale);
}

/** Video player page: messages/watch.*.json. */
export async function getWatchContent(locale: Locale): Promise<WatchContent> {
  return withBrand(await watchContent[locale](), locale);
}

/** Exam intro, questions and result: messages/exam.*.json. */
export async function getExamContent(locale: Locale): Promise<ExamContent> {
  return withBrand(await examContent[locale](), locale);
}

/** Log in, sign up and password reset copy: messages/auth.*.json. */
export async function getAuthContent(locale: Locale): Promise<AuthContent> {
  return withBrand(await authContent[locale](), locale);
}

/** Profile page copy: messages/profile.*.json. */
export async function getProfileContent(
  locale: Locale,
): Promise<ProfileContent> {
  return withBrand(await profileContent[locale](), locale);
}

/** Certificate page and certificate copy: messages/certificate.*.json. */
export async function getCertificateContent(
  locale: Locale,
): Promise<CertificateContent> {
  return withBrand(await certificateContent[locale](), locale);
}

/** Basket page copy: messages/basket.*.json. */
export async function getBasketContent(locale: Locale): Promise<BasketContent> {
  return withBrand(await basketContent[locale](), locale);
}

/**
 * All landing page copy (placeholders included) for one language, with the
 * brand name filled in. Edit messages/landing.*.json to change the text.
 */
export async function getLandingContent(
  locale: Locale,
): Promise<LandingContent> {
  return withBrand(await landingContent[locale](), locale);
}
