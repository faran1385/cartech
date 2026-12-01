import { localizedHref, type Locale } from "./i18n/config";

/**
 * Where a lesson, quiz or exam of a course opens. `owner` keeps the mock's
 * ?demo=enrolled on the way; the real site knows from the session.
 */
export function lessonHref(
  locale: Locale,
  slug: string,
  item: { id: string; kind: "video" | "quiz" | "exam" } | null,
  owner: boolean,
) {
  const base = localizedHref(locale, `/learn/${slug}`);
  const demo = owner ? "demo=enrolled" : "";
  if (item && item.kind !== "video") {
    return `${base}/exam/${item.id}${demo && `?${demo}`}`;
  }
  const query = [item && `lesson=${item.id}`, demo].filter(Boolean).join("&");
  return query ? `${base}?${query}` : base;
}
