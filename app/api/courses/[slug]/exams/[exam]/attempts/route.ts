import { NextResponse, type NextRequest } from "next/server";
import { queryCourseDetail, queryEnrollment } from "@/lib/data/course-detail";
import { parseScenario, queryExamStart } from "@/lib/data/exam";
import { fail } from "@/lib/exam/respond";

/**
 * Begins an attempt and returns its questions. Refused while the wait after a
 * round is running, and once the exam is passed.
 */
export async function POST(
  request: NextRequest,
  { params }: RouteContext<"/api/courses/[slug]/exams/[exam]/attempts">,
) {
  const { slug, exam } = await params;
  const query = request.nextUrl.searchParams;
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  const locale = query.get("locale") ?? undefined;
  const course = queryCourseDetail(slug, locale);
  if (!course) return fail({ message: "not_found" }, 404);
  if (!queryEnrollment(course, query.get("demo") ?? undefined)) {
    return fail({ message: "not_enrolled" }, 403);
  }

  const outcome = queryExamStart({
    slug,
    examId: exam,
    locale,
    scenario: parseScenario(query.get("exam")),
  });
  if (outcome.ok) return NextResponse.json(outcome.attempt, { status: 201 });
  if (outcome.code === "locked") {
    return fail(
      { message: "locked", retryAfterSeconds: outcome.retryAfterSeconds },
      409,
    );
  }
  return fail({ message: outcome.code }, outcome.code === "passed" ? 409 : 404);
}
