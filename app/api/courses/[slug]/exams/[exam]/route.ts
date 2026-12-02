import { NextResponse, type NextRequest } from "next/server";
import { queryCourseDetail, queryEnrollment } from "@/lib/data/course-detail";
import { parseScenario, queryExam } from "@/lib/data/exam";
import { fail } from "@/lib/exam/respond";

/**
 * Where the person stands with one exam: its rules, the attempts of this round
 * and, once they are all used, how long until a new round. The real backend
 * decides from the session; the mock takes ?demo=enrolled and ?exam=<scenario>.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/courses/[slug]/exams/[exam]">,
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

  const info = queryExam({
    slug,
    examId: exam,
    locale,
    scenario: parseScenario(query.get("exam")),
  });
  return info ? NextResponse.json(info) : fail({ message: "not_found" }, 404);
}
