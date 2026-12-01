import type { NextRequest } from "next/server";
import { createComment, delay, fail, listComments } from "@/lib/comments/api";
import { queryLesson } from "@/lib/data/watch";

type Context = RouteContext<"/api/courses/[slug]/lessons/[lesson]/comments">;

// The real backend also checks that the person may watch the lesson.

export async function GET(request: NextRequest, { params }: Context) {
  const { slug, lesson } = await params;
  await delay();
  if (!queryLesson(slug, lesson)) return fail("not_found", 404);
  return listComments(request.nextUrl.searchParams, {
    slug,
    lessonId: lesson,
  });
}

export async function POST(request: Request, { params }: Context) {
  const { slug, lesson } = await params;
  if (!queryLesson(slug, lesson)) return fail("not_found", 404);
  return createComment(request);
}
