import mock from "@/mocks/exam.json";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import type { CourseDetail } from "@/types/course-detail";
import type {
  ExamAnswers,
  ExamAttempt,
  ExamAttemptSummary,
  ExamInfo,
  ExamResult,
  ExamRules,
} from "@/types/exam";
import { queryCourseDetail } from "./course-detail";

type Translated = Record<Locale, string>;

type MockQuestion = {
  id: string;
  text: Translated;
  multiple: boolean;
  options: { id: string; text: Translated }[];
  correct: string[];
};

const questions = mock.questions as MockQuestion[];

/**
 * Mock only: where the signed-in person stands. ?exam=<name> picks one; the
 * real answer comes from their account. Every attempt here is of one round:
 * the round only ends in a wait when its last attempt is used up.
 */
export const examScenarios = [
  /** Nothing taken yet. */
  "fresh",
  /** One failed attempt; two left. */
  "retry",
  /** Two failed; the last one is next. */
  "last",
  /** All three failed: waiting for a new round. */
  "locked",
  /** Passed on the second attempt. */
  "passed",
] as const;

export type ExamScenario = (typeof examScenarios)[number];

export function parseScenario(value?: string | null): ExamScenario {
  return examScenarios.find((name) => name === value) ?? "fresh";
}

const failed = (number: number, percent: number): ExamAttemptSummary => ({
  number,
  percent,
  passed: false,
});

const history: Record<ExamScenario, ExamAttemptSummary[]> = {
  fresh: [],
  retry: [failed(1, 58)],
  last: [failed(1, 58), failed(2, 64)],
  locked: [failed(1, 58), failed(2, 64), failed(3, 67)],
  passed: [failed(1, 58), { number: 2, percent: 83, passed: true }],
};

/** Per course: not every exam gives a certificate. */
export function examRules(slug: string): ExamRules {
  const { rules } = mock;
  return {
    questionsCount: questions.length,
    timeLimitSeconds: rules.timeLimitMinutes * 60,
    passPercent: rules.passPercent,
    maxAttempts: rules.maxAttempts,
    cooldownSeconds: rules.cooldownHours * 3600,
    certificate: !mock.withoutCertificate.includes(slug),
  };
}

function findExam(course: CourseDetail, examId: string) {
  for (const section of course.sections) {
    const item = section.items.find(
      (entry) => entry.id === examId && entry.kind === "exam",
    );
    if (item) return { item, section };
  }
  return null;
}

/** The ids of a course's exams, for prerendering. */
export function getExamIds(slug: string) {
  const course = queryCourseDetail(slug, defaultLocale);
  return (
    course?.sections.flatMap((section) =>
      section.items.filter((item) => item.kind === "exam").map(({ id }) => id),
    ) ?? []
  );
}

/** Where a course's exam sits: its title and the section it closes. */
export function queryExamPlace(
  slug: string,
  examId: string,
  requested: string = defaultLocale,
) {
  const course = queryCourseDetail(slug, requested);
  const found = course && findExam(course, examId);
  return found && course
    ? { course, title: found.item.title, section: found.section.title }
    : null;
}

type ExamQuery = {
  slug: string;
  examId: string;
  locale?: string;
  scenario: ExamScenario;
};

/**
 * Shared query logic. Used by BOTH the mock route handler
 * (app/api/courses/[slug]/exams/[exam]) and the exam page.
 */
export function queryExam({
  slug,
  examId,
  locale,
  scenario,
}: ExamQuery): ExamInfo | null {
  const place = queryExamPlace(slug, examId, locale);
  if (!place) return null;

  const rules = examRules(slug);
  const attempts = history[scenario];
  const pass = attempts.find((attempt) => attempt.passed);
  const spent = !pass && attempts.length >= rules.maxAttempts;

  return {
    id: examId,
    title: place.title,
    rules,
    attempts,
    passed: pass
      ? {
          percent: pass.percent,
          certificateId: rules.certificate ? mock.certificateId : null,
        }
      : null,
    retryAfterSeconds: spent ? mock.lockedWaitSeconds : null,
  };
}

export type StartOutcome =
  | { ok: true; attempt: ExamAttempt }
  | { ok: false; code: "not_found" }
  | { ok: false; code: "passed" }
  | { ok: false; code: "locked"; retryAfterSeconds: number };

/**
 * Begins the next attempt of the round, with the questions and without the
 * answers. The real backend gives the same attempt again if one is already
 * running, so opening the page twice never costs a second attempt.
 */
export function queryExamStart(query: ExamQuery): StartOutcome {
  const info = queryExam(query);
  if (!info) return { ok: false, code: "not_found" };
  if (info.passed) return { ok: false, code: "passed" };
  if (info.retryAfterSeconds !== null) {
    return {
      ok: false,
      code: "locked",
      retryAfterSeconds: info.retryAfterSeconds,
    };
  }

  const locale = isLocale(query.locale) ? query.locale : defaultLocale;
  const number = info.attempts.length + 1;
  return {
    ok: true,
    attempt: {
      id: String(number),
      number,
      secondsLeft: info.rules.timeLimitSeconds,
      questions: questions.map((question) => ({
        id: question.id,
        text: question.text[locale],
        multiple: question.multiple,
        options: question.options.map((option) => ({
          id: option.id,
          text: option.text[locale],
        })),
      })),
    },
  };
}

const sameSet = (left: string[], right: string[]) =>
  left.length === right.length && left.every((id) => right.includes(id));

export type SubmitOutcome =
  { ok: true; result: ExamResult } | { ok: false; code: "not_found" };

/**
 * Marks an attempt. A question counts only when every right option and no
 * wrong one is chosen; one left empty is unanswered, not wrong.
 */
export function queryExamSubmit(
  query: ExamQuery & { attemptId: string; answers: ExamAnswers },
): SubmitOutcome {
  const info = queryExam(query);
  if (!info) return { ok: false, code: "not_found" };
  const number = info.attempts.length + 1;
  if (query.attemptId !== String(number) || info.passed) {
    return { ok: false, code: "not_found" };
  }

  let correct = 0;
  let blank = 0;
  for (const question of questions) {
    const given = (query.answers[question.id] ?? []).filter((id) =>
      question.options.some((option) => option.id === id),
    );
    if (given.length === 0) blank += 1;
    else if (sameSet(given, question.correct)) correct += 1;
  }

  const { rules } = info;
  const total = questions.length;
  const percent = Math.round((correct / total) * 100);
  const passed = percent >= rules.passPercent;
  const attemptsLeft = passed ? 0 : Math.max(0, rules.maxAttempts - number);

  return {
    ok: true,
    result: {
      attemptNumber: number,
      maxAttempts: rules.maxAttempts,
      percent,
      passPercent: rules.passPercent,
      total,
      correct,
      wrong: total - correct - blank,
      blank,
      passed,
      certificateId: passed && rules.certificate ? mock.certificateId : null,
      attemptsLeft,
      // Only the last attempt of a round that did not pass starts the wait.
      retryAfterSeconds:
        !passed && attemptsLeft === 0 ? rules.cooldownSeconds : null,
    },
  };
}
