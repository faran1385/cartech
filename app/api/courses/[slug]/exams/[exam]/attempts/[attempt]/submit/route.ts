import { NextResponse, type NextRequest } from "next/server";
import { queryCourseDetail, queryEnrollment } from "@/lib/data/course-detail";
import { parseScenario, queryExamSubmit } from "@/lib/data/exam";
import type { ExamAnswers, ExamSubmission } from "@/types/exam";
import { fail } from "@/lib/exam/respond";

/** Whatever is not a list of ids is dropped rather than trusted. */
function cleanAnswers(value: unknown): ExamAnswers {
  if (typeof value !== "object" || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).map(([question, ids]) => [
      question,
      Array.isArray(ids)
        ? ids.filter((id): id is string => typeof id === "string")
        : [],
    ]),
  );
}

/**
 * Hands in an attempt and marks it. The real backend also accepts a hand-in
 * made just after the time limit, since the timer submits on its own.
 */
export async function POST(
  request: NextRequest,
  {
    params,
  }: RouteContext<"/api/courses/[slug]/exams/[exam]/attempts/[attempt]/submit">,
) {
  const { slug, exam, attempt } = await params;
  const query = request.nextUrl.searchParams;
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  const body = (await request.json().catch(() => null)) as
    | Partial<ExamSubmission>
    | null;
  const locale = query.get("locale") ?? undefined;
  const course = queryCourseDetail(slug, locale);
  if (!course) return fail({ message: "not_found" }, 404);
  if (!queryEnrollment(course, query.get("demo") ?? undefined)) {
    return fail({ message: "not_enrolled" }, 403);
  }

  const outcome = queryExamSubmit({
    slug,
    examId: exam,
    locale,
    scenario: parseScenario(query.get("exam")),
    attemptId: attempt,
    answers: cleanAnswers(body?.answers),
  });
  return outcome.ok
    ? NextResponse.json(outcome.result)
    : fail({ message: outcome.code }, 404);
}
