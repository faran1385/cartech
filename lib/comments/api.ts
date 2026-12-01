import { NextResponse } from "next/server";
import en from "@/messages/en.json";
import fa from "@/messages/fa.json";
import { queryComments } from "@/lib/data/comments";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import type {
  Comment,
  CommentEditResponse,
  CommentErrorCode,
  NewComment,
} from "@/types/comment";
import { MAX_BODY_LENGTH } from "./limits";
import { isCommentBody } from "./rich-text";

// What the mock comment routes of courses and lessons share. Server only.

const brands = { en: en.brand.name, fa: fa.brand.name };

export async function delay() {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
}

export function fail(message: CommentErrorCode, status: number) {
  return NextResponse.json({ message }, { status });
}

export function listComments(
  query: URLSearchParams,
  of: { slug: string; lessonId?: string },
) {
  const requested = query.get("locale") ?? undefined;
  const locale = isLocale(requested) ? requested : defaultLocale;

  return NextResponse.json(
    queryComments({
      ...of,
      locale,
      page: Number(query.get("page")) || undefined,
      brand: brands[locale],
    }),
  );
}

/** The request's JSON, or the error to answer with. */
async function readInput(request: Request) {
  const raw = await request.text();
  await delay();
  if (raw.length > MAX_BODY_LENGTH) {
    return { error: fail("invalid_comment", 413) };
  }
  try {
    return { input: JSON.parse(raw) as Partial<NewComment> | null };
  } catch {
    return { error: fail("invalid_comment", 400) };
  }
}

/**
 * Mock only: nothing is stored, the new comment is just returned. The real
 * backend takes the author from the session.
 */
export async function createComment(request: Request) {
  const { input, error } = await readInput(request);
  if (error) return error;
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

/**
 * Mock only: returns the change. The real backend must check that the comment
 * belongs to the person asking.
 */
export async function updateComment(request: Request, id: string) {
  const { input, error } = await readInput(request);
  if (error) return error;
  if (!isCommentBody(input?.body)) return fail("invalid_comment", 422);

  const saved: CommentEditResponse = {
    id,
    body: input.body,
    editedAt: new Date().toISOString(),
  };
  return NextResponse.json(saved);
}
