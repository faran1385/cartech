import { localizedHref, type Locale } from "@/lib/i18n/config";

/**
 * Mock only: what the exam pages carry from one to the next so the data stays
 * the same. ?demo=enrolled is the person who owns the course; ?exam picks where
 * they stand (see lib/data/exam.ts). The real site knows from the session.
 */
export type ExamCarry = { demo?: string; scenario?: string };

export type ExamPage = "intro" | "take" | "result";

export function examHref(
  locale: Locale,
  slug: string,
  examId: string,
  page: ExamPage,
  carry: ExamCarry,
) {
  const path = `/learn/${slug}/exam/${examId}${page === "intro" ? "" : `/${page}`}`;
  const query = new URLSearchParams();
  if (carry.demo) query.set("demo", carry.demo);
  if (carry.scenario && carry.scenario !== "fresh") {
    query.set("exam", carry.scenario);
  }
  const text = query.toString();
  return localizedHref(locale, path) + (text ? `?${text}` : "");
}

/** The parameters every exam request carries (see services/exam.ts). */
export function examParams(locale: Locale, carry: ExamCarry) {
  const params: Record<string, string> = { locale };
  if (carry.demo) params.demo = carry.demo;
  if (carry.scenario) params.exam = carry.scenario;
  return params;
}

/**
 * Mock only: where someone stands after handing in attempt `number`, so the
 * links after a result lead to what a real account would show next. Without a
 * backend that remembers attempts, the page has to say it.
 */
export function scenarioAfter(number: number, passed: boolean) {
  if (passed) return "passed";
  if (number <= 1) return "retry";
  return number === 2 ? "last" : "locked";
}
