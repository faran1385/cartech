import type { NextRequest } from "next/server";
import { createComment, delay, fail, listComments } from "@/lib/comments/api";
import { queryCourseDetail } from "@/lib/data/course-detail";

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/courses/[slug]/comments">,
) {
  const { slug } = await params;
  await delay();
  if (!queryCourseDetail(slug)) return fail("not_found", 404);
  return listComments(request.nextUrl.searchParams, { slug });
}

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/courses/[slug]/comments">,
) {
  const { slug } = await params;
  if (!queryCourseDetail(slug)) return fail("not_found", 404);
  return createComment(request);
}
