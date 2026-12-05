import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatAgo, nameInitials } from "@/lib/comments/format";
import { toPlainText } from "@/lib/comments/rich-text";
import type { ThreadRow } from "@/lib/comments/tree";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import { CommentBody, type Timestamps } from "./comment-body";
import { ReplyQuote } from "./reply-quote";

/** Replies stop moving sideways after this many levels. */
const INDENT_LEVELS = { mobile: 2, desktop: 3 };

type Props = {
  locale: Locale;
  row: ThreadRow;
  highlighted: boolean;
  replying: boolean;
  /** Who wrote it, ready to show. */
  name: string;
  /** Who wrote the comment it answers; empty when it answers none. */
  parentName: string;
  onReply: () => void;
  onShowParent: (id: string) => void;
  /** Given for a comment its author may change. */
  onEdit?: () => void;
  /** The editor in place of the text, while it is being changed. */
  editor?: ReactNode;
  timestamps?: Timestamps;
  text: CourseContent["comments"];
  /** The reply box, while it is open. */
  children: ReactNode;
};

const actionClass =
  "h-11 cursor-pointer rounded-[10px] px-3 text-[15px] font-medium text-muted transition-colors hover:bg-surface hover:text-foreground";

export const commentDomId = (id: string) => `comment-${id}`;

export function indentStyle(depth: number) {
  return {
    "--depth": Math.min(depth, INDENT_LEVELS.mobile),
    "--depth-md": Math.min(depth, INDENT_LEVELS.desktop),
  } as CSSProperties;
}

export const indentClass =
  "ps-[calc(var(--depth)*20px)] md:ps-[calc(var(--depth-md)*44px)]";

export function CommentItem({
  locale,
  row,
  highlighted,
  replying,
  name,
  parentName,
  onReply,
  onShowParent,
  onEdit,
  editor,
  timestamps,
  text,
  children,
}: Props) {
  const { comment, parent, depth } = row;
  const { isTeam } = comment.author;

  return (
    <li className={indentClass} style={indentStyle(depth)}>
      <article
        id={commentDomId(comment.id)}
        // Takes the focus when a quote leads here.
        tabIndex={-1}
        aria-label={
          parent
            ? `${name}, ${text.replyingTo.replace("{name}", parentName)}`
            : name
        }
        className={cn(
          "-m-2 flex scroll-mt-[calc(var(--scroll-offset,var(--header-height))+16px)] items-start gap-3 rounded-xl p-2 outline-none transition-colors duration-500 md:gap-4",
          highlighted && "bg-brand-tint",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex size-8 flex-none items-center justify-center rounded-full text-xs font-bold md:size-10 md:text-[14px]",
            isTeam ? "bg-brand-tint text-brand-action" : "bg-surface",
          )}
        >
          {nameInitials(name, isTeam ? 1 : 2)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 md:gap-x-3">
            <span className="font-bold md:text-base">{name}</span>
            {isTeam && (
              <span className="flex h-6 items-center rounded-full border border-border bg-background px-2.5 text-xs font-bold text-brand-action">
                {text.team}
              </span>
            )}
            <time
              dateTime={comment.createdAt}
              className="tabular text-[13px] text-muted md:text-[14px]"
            >
              {formatAgo(locale, comment.createdAt)}
            </time>
            {comment.editedAt && (
              <span className="text-[13px] text-muted md:text-[14px]">
                {text.edited}
              </span>
            )}
          </div>
          {parent && (
            <ReplyQuote
              name={parentName}
              text={toPlainText(parent.body, text.photo)}
              hint={text.goToOriginal}
              onSelect={() => onShowParent(parent.id)}
            />
          )}
          {editor ?? (
            <>
              <CommentBody
                body={comment.body}
                photoLabel={text.photo}
                timestamps={timestamps}
              />
              <div className="-ms-3 flex flex-wrap gap-x-1">
                <button
                  type="button"
                  aria-expanded={replying}
                  onClick={onReply}
                  className={actionClass}
                >
                  {text.reply}
                </button>
                {onEdit && (
                  <button
                    type="button"
                    onClick={onEdit}
                    className={actionClass}
                  >
                    {text.edit}
                  </button>
                )}
              </div>
            </>
          )}
          {children}
        </div>
      </article>
    </li>
  );
}
