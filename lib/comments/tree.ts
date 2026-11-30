import type { Comment } from "@/types/comment";

export type ThreadRow = {
  comment: Comment;
  /** 0 for the first comment of the thread; no upper limit. */
  depth: number;
  parent: Comment | null;
};

/** Replies shown before "Show more replies". */
export const VISIBLE_REPLIES = 3;

/**
 * Puts a thread in reading order: each comment is followed by its replies,
 * oldest first. Cutting this list anywhere never hides a visible reply's
 * parent, because parents always come before their replies.
 */
export function toRows(comments: Comment[]): ThreadRow[] {
  const byId = new Map(comments.map((comment) => [comment.id, comment]));
  const children = new Map<string | null, Comment[]>();
  for (const comment of comments) {
    // A reply whose parent is missing starts at the top rather than vanishing.
    const key =
      comment.parentId && byId.has(comment.parentId) ? comment.parentId : null;
    children.set(key, [...(children.get(key) ?? []), comment]);
  }

  const rows: ThreadRow[] = [];
  const add = (parent: Comment | null, depth: number) => {
    const replies = [...(children.get(parent?.id ?? null) ?? [])].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
    for (const comment of replies) {
      rows.push({ comment, depth, parent });
      add(comment, depth + 1);
    }
  };
  add(null, 0);
  return rows;
}
