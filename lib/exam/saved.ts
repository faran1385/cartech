import { useSyncExternalStore } from "react";
import type { ExamAnswers, ExamAttempt, ExamResult } from "@/types/exam";

/**
 * An attempt on its way, kept for this tab so a reload carries on where it
 * stopped instead of starting over. The deadline is a clock time, so the time
 * spent away still counts.
 */
export type SavedAttempt = {
  attempt: ExamAttempt;
  /** Epoch milliseconds. */
  deadline: number;
  answers: ExamAnswers;
  /** Index of the question on screen. */
  current: number;
};

type Kind = "attempt" | "result";

const keyOf = (kind: Kind, slug: string, exam: string) =>
  `cartech-exam-${kind}:${slug}/${exam}`;

function read(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private windows can refuse; the exam still works, it just cannot resume.
  }
}

function parse<T>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const never = () => () => {};

/** Storage never says it changed from inside the tab, so there is nothing to follow. */
function useStored(key: string) {
  return useSyncExternalStore(
    never,
    () => read(key),
    // undefined on the server and while hydrating: told apart from "nothing saved".
    () => undefined,
  );
}

/** undefined until the page is in the browser, then null or what was saved. */
export function useSavedAttempt(slug: string, exam: string) {
  const raw = useStored(keyOf("attempt", slug, exam));
  return raw === undefined ? undefined : parse<SavedAttempt>(raw);
}

export function useSavedResult(slug: string, exam: string) {
  const raw = useStored(keyOf("result", slug, exam));
  return raw === undefined ? undefined : parse<ExamResult>(raw);
}

export const saveAttempt = (
  slug: string,
  exam: string,
  value: SavedAttempt | null,
) => write(keyOf("attempt", slug, exam), value);

export const saveResult = (
  slug: string,
  exam: string,
  value: ExamResult | null,
) => write(keyOf("result", slug, exam), value);
