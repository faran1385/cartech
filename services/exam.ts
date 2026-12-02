import { api } from "@/lib/api";
import type {
  ExamAnswers,
  ExamAttempt,
  ExamResult,
  ExamSubmission,
} from "@/types/exam";

/**
 * Client-side service. Components call this, never axios directly.
 * `params` is what every exam request carries: the language, and while the
 * data is mocked ?demo and ?exam, which say who is asking and where they stand.
 */
export type ExamParams = Record<string, string>;

const base = (slug: string, exam: string) =>
  `/courses/${slug}/exams/${exam}/attempts`;

export async function startAttempt(
  slug: string,
  exam: string,
  params: ExamParams,
  signal?: AbortSignal,
) {
  const { data } = await api.post<ExamAttempt>(base(slug, exam), null, {
    params,
    signal,
  });
  return data;
}

export async function submitAttempt(
  slug: string,
  exam: string,
  attempt: string,
  answers: ExamAnswers,
  params: ExamParams,
) {
  const body: ExamSubmission = { answers };
  const { data } = await api.post<ExamResult>(
    `${base(slug, exam)}/${attempt}/submit`,
    body,
    { params },
  );
  return data;
}
