import { fail, updateComment } from "@/lib/comments/api";
import { queryLesson } from "@/lib/data/watch";

/** Authors change their own comments on a video. */
export async function PATCH(
  request: Request,
  {
    params,
  }: RouteContext<"/api/courses/[slug]/lessons/[lesson]/comments/[comment]">,
) {
  const { slug, lesson, comment } = await params;
  if (!queryLesson(slug, lesson)) return fail("not_found", 404);
  return updateComment(request, comment);
}
