import { NextResponse, type NextRequest } from "next/server";
import { queryCourseDetail, queryEnrollment } from "@/lib/data/course-detail";
import { canWatch, queryLesson, videosOf, withheld } from "@/lib/data/watch";
import type { LessonErrorCode } from "@/types/watch";

function fail(message: LessonErrorCode, status: number) {
  return NextResponse.json({ message }, { status });
}

/**
 * One video lesson. The real backend decides from the session whether the video
 * is included; the mock takes ?demo=enrolled, like the pages.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/courses/[slug]/lessons/[lesson]">,
) {
  const { slug, lesson: id } = await params;
  const query = request.nextUrl.searchParams;
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  const locale = query.get("locale") ?? undefined;
  const course = queryCourseDetail(slug, locale);
  const lesson = queryLesson(slug, id, locale);
  const item = course && videosOf(course).find((video) => video.id === id);
  if (!course || !lesson || !item) return fail("not_found", 404);

  const enrollment = queryEnrollment(course, query.get("demo") ?? undefined);
  return NextResponse.json(
    canWatch(item, enrollment) ? lesson : withheld(lesson),
  );
}
