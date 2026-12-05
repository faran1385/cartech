"use client";

import { ChevronDown } from "lucide-react";
import { memo, useMemo } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { toRows, VISIBLE_REPLIES } from "@/lib/comments/tree";
import { formatCount } from "@/lib/format";
import type { Comment } from "@/types/comment";
import { indentClass, indentStyle } from "./comment-item";
import { CommentRow } from "./comment-row";
import { useCommentsConfig, useCommentsStore } from "./comments-provider";

const NONE: Comment[] = [];

type Props = {
  threadId: string;
  /** What the server sent for this thread. */
  comments: Comment[];
};

/**
 * A first comment and its replies, with long threads folded. It follows the
 * replies posted into it and whether it is folded, and nothing else.
 */
export const CommentThread = memo(function CommentThread({
  threadId,
  comments,
}: Props) {
  useRenderCount(`Thread ${threadId}`);
  const { locale, text } = useCommentsConfig();
  const posted = useCommentsStore((state) => state.posted[threadId]) ?? NONE;
  const expanded = useCommentsStore((state) => state.expanded.has(threadId));
  const toggle = useCommentsStore((state) => state.toggleThread);

  const rows = useMemo(
    () => toRows(posted.length ? [...comments, ...posted] : comments),
    [comments, posted],
  );
  const hidden = Math.max(0, rows.length - 1 - VISIBLE_REPLIES);
  const shown = expanded ? rows : rows.slice(0, 1 + VISIBLE_REPLIES);

  return (
    <ul className="flex flex-col gap-6 md:gap-7">
      {shown.map((row) => (
        <CommentRow key={row.comment.id} row={row} threadId={threadId} />
      ))}
      {hidden > 0 && (
        <li className={indentClass} style={indentStyle(1)}>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => toggle(threadId)}
            className="tabular -ms-1 -mt-3 flex h-11 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[14px] font-bold text-brand-action transition-colors hover:bg-surface md:-mt-4"
          >
            <ChevronDown
              className={cn(
                "size-4 transition-transform",
                expanded && "rotate-180",
              )}
              strokeWidth={2}
              aria-hidden
            />
            {expanded
              ? text.showLess
              : formatCount(locale, text.showMore, hidden)}
          </button>
        </li>
      )}
    </ul>
  );
});
