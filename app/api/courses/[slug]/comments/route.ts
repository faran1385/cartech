import { NextResponse, type NextRequest } from "next/server";
import { isCommentBody } from "@/lib/comments/rich-text";
import { MAX_BODY_LENGTH } from "@/lib/comments/limits";
import { queryComments } from "@/lib/data/comments";
import { queryCourseDetail } from "@/lib/data/course-detail";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import en from "@/messages/en.json";
import fa from "@/messages/fa.json";
import type { Comment, CommentErrorCode, NewComment } from "@/types/comment";

const brands = { en: en.brand.name, fa: fa.brand.name };

async function delay() {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
}

function fail(message: CommentErrorCode, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/courses/[slug]/comments">,
) {
  const { slug } = await params;
  const query = request.nextUrl.searchParams;
  await delay();

  if (!queryCourseDetail(slug)) return fail("not_found", 404);
  const requested = query.get("locale") ?? undefined;
  const locale = isLocale(requested) ? requested : defaultLocale;

  return NextResponse.json(
    queryComments({
      slug,
      locale,
      page: Number(query.get("page")) || undefined,
      brand: brands[locale],
    }),
  );
}

/**
 * Mock only: nothing is stored, the new comment is just returned. The real
 * backend takes the author from the session.
 */
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/courses/[slug]/comments">,
) {
  const { slug } = await params;
  const raw = await request.text();
  await delay();

  if (!queryCourseDetail(slug)) return fail("not_found", 404);
  if (raw.length > MAX_BODY_LENGTH) return fail("invalid_comment", 413);

  let input: Partial<NewComment> | null = null;
  try {
    input = JSON.parse(raw) as Partial<NewComment>;
  } catch {
    return fail("invalid_comment", 400);
  }
  const parentId = input?.parentId ?? null;
  if (
    !isCommentBody(input?.body) ||
    (parentId !== null && typeof parentId !== "string")
  ) {
    return fail("invalid_comment", 422);
  }

  const comment: Comment = {
    id: crypto.randomUUID(),
    parentId,
    author: { id: "me", name: "" },
    createdAt: new Date().toISOString(),
    body: input.body,
  };
  return NextResponse.json(comment, { status: 201 });
}
