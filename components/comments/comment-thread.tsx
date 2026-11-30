import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { toRows, VISIBLE_REPLIES, type ThreadRow } from "@/lib/comments/tree";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { Comment } from "@/types/comment";
import { indentClass, indentStyle } from "./comment-item";

type Props = {
  locale: Locale;
  comments: Comment[];
  expanded: boolean;
  onToggle: () => void;
  renderComment: (row: ThreadRow) => ReactNode;
  text: Pick<CourseContent["comments"], "showMore" | "showLess">;
};

/** A first comment and its replies, with long threads folded. */
export function CommentThreadList({
  locale,
  comments,
  expanded,
  onToggle,
  renderComment,
  text,
}: Props) {
  const rows = toRows(comments);
  const hidden = Math.max(0, rows.length - 1 - VISIBLE_REPLIES);
  const shown = expanded ? rows : rows.slice(0, 1 + VISIBLE_REPLIES);

  return (
    <ul className="flex flex-col gap-6 md:gap-7">
      {shown.map(renderComment)}
      {hidden > 0 && (
        <li className={indentClass} style={indentStyle(1)}>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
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
}
