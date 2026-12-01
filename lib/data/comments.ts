import mock from "@/mocks/comments.json";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { toRows } from "@/lib/comments/tree";
import type {
  Comment,
  CommentsResponse,
  CommentThread,
  RichBlock,
} from "@/types/comment";

/** Threads on one page. A thread is never split between pages. */
export const THREADS_PER_PAGE = 4;

type MockComment = Omit<Comment, "author" | "body"> & {
  author: { id: string; name: Record<Locale, string>; isTeam?: boolean };
  body: Record<Locale, RichBlock[]>;
};

const courses = mock.courses as unknown as Record<
  string,
  MockComment[] | undefined
>;

const lessons = mock.lessons as unknown as Record<
  string,
  MockComment[] | undefined
>;

type CommentsQuery = {
  slug: string;
  /** Given for the comments under one video. */
  lessonId?: string;
  locale?: string;
  page?: number;
  /** Fills {brand} in the team's name. */
  brand: string;
};

/** Newest threads first; replies inside a thread run oldest first. */
export function queryComments({
  slug,
  lessonId,
  locale: requested = defaultLocale,
  page = 1,
  brand,
}: CommentsQuery): CommentsResponse {
  const locale = isLocale(requested) ? requested : defaultLocale;
  const source = lessonId ? lessons[`${slug}/${lessonId}`] : courses[slug];
  const comments = (source ?? []).map(
    ({ author, body, ...comment }): Comment => ({
      ...comment,
      author: {
        ...author,
        name: author.name[locale].replace("{brand}", brand),
      },
      body: body[locale],
    }),
  );

  const threads: CommentThread[] = [];
  for (const row of toRows(comments)) {
    if (row.depth === 0) {
      threads.push({ id: row.comment.id, comments: [row.comment] });
    } else {
      threads[threads.length - 1].comments.push(row.comment);
    }
  }
  threads.sort((a, b) =>
    b.comments[0].createdAt.localeCompare(a.comments[0].createdAt),
  );

  const totalPages = Math.max(1, Math.ceil(threads.length / THREADS_PER_PAGE));
  const safePage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (safePage - 1) * THREADS_PER_PAGE;

  return {
    threads: threads.slice(start, start + THREADS_PER_PAGE),
    page: safePage,
    totalPages,
    total: comments.length,
  };
}
