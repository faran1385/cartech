"use client";

import { useEffect, useRef, useState } from "react";
import { CourseHeading } from "@/components/course/course-heading";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useComments } from "@/hooks/use-comments";
import { cn } from "@/lib/cn";
import type { ThreadRow } from "@/lib/comments/tree";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import { postComment } from "@/services/comments";
import { useAuthStore } from "@/stores/auth";
import type { Comment, CommentThread, RichBlock } from "@/types/comment";
import { CommentComposer } from "./comment-composer";
import { commentDomId, CommentItem } from "./comment-item";
import { CommentThreadList } from "./comment-thread";
import { CommentsSkeleton } from "./comments-skeleton";

type Props = {
  locale: Locale;
  slug: string;
  text: CourseContent["comments"];
};

/** A comment posted in this visit, and the thread it belongs to. */
type Posted = { threadId: string; comment: Comment };

const HIGHLIGHT_MS = 1800;

function scrollToElement(element: Element, block: ScrollLogicalPosition) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ block, behavior: still ? "auto" : "smooth" });
}

/** Adds what was just posted; the mock server does not keep it. */
function withPosted(
  threads: CommentThread[],
  posted: Posted[],
  page: number,
): CommentThread[] {
  // New threads are the newest, so they open the first page.
  const started =
    page === 1
      ? posted
          .filter(({ threadId, comment }) => threadId === comment.id)
          .map(({ threadId }) => ({ id: threadId, comments: [] as Comment[] }))
          .reverse()
      : [];

  return [...started, ...threads].map((thread) => ({
    id: thread.id,
    comments: [
      ...thread.comments,
      ...posted
        .filter((entry) => entry.threadId === thread.id)
        .map((entry) => entry.comment),
    ],
  }));
}

export function CommentsSection({ locale, slug, text }: Props) {
  const [page, setPage] = useState(1);
  const { data, loading, failed, retry } = useComments(slug, locale, page);
  const user = useAuthStore((state) => state.user);
  const [posted, setPosted] = useState<Posted[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [highlighted, setHighlighted] = useState<string | null>(null);
  /** A comment to bring into view once it is on the page. */
  const [target, setTarget] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const section = useRef<HTMLElement>(null);

  const threads = data ? withPosted(data.threads, posted, data.page) : [];
  const total = (data?.total ?? 0) + posted.length;

  function show(id: string) {
    const element = document.getElementById(commentDomId(id));
    if (!element) return false;
    scrollToElement(element, "center");
    element.focus({ preventScroll: true });
    setHighlighted(id);
    return true;
  }

  useEffect(() => {
    if (!highlighted) return;
    const timer = setTimeout(() => setHighlighted(null), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlighted]);

  // Waits for the render (or page change) that puts the new comment up.
  useEffect(() => {
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      if (show(target)) setTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  });

  async function post(
    body: RichBlock[],
    parent: { threadId: string; id: string } | null,
  ) {
    const comment = await postComment(slug, {
      parentId: parent?.id ?? null,
      body,
    });
    const threadId = parent?.threadId ?? comment.id;
    setPosted((list) => [...list, { threadId, comment }]);
    setAnnouncement(text.posted);
    if (parent) {
      // The reply must not land in the folded part.
      setExpanded((set) => new Set(set).add(threadId));
      setReplyTo(null);
    } else {
      setPage(1);
    }
    setTarget(comment.id);
  }

  function changePage(next: number) {
    setPage(next);
    setReplyTo(null);
    if (section.current) scrollToElement(section.current, "start");
  }

  function authorName(comment: Comment) {
    if (comment.author.id !== "me") return comment.author.name;
    const own = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
    return own || text.you;
  }

  const renderComment = (threadId: string) =>
    function renderRow(row: ThreadRow) {
      const { id } = row.comment;
      const replying = replyTo === id;
      return (
        <CommentItem
          key={id}
          locale={locale}
          row={row}
          highlighted={highlighted === id}
          replying={replying}
          authorName={authorName}
          onReply={() => setReplyTo(replying ? null : id)}
          onShowParent={show}
          text={text}
        >
          {replying && (
            <div className="max-w-[640px] pt-1">
              <CommentComposer
                label={text.replyLabel}
                submitLabel={text.reply}
                text={text}
                onCancel={() => setReplyTo(null)}
                onPost={(body) => post(body, { threadId, id })}
              />
            </div>
          )}
        </CommentItem>
      );
    };

  return (
    <section
      ref={section}
      id="comments"
      aria-labelledby="comments-title"
      className="flex scroll-mt-[calc(var(--header-height)+16px)] flex-col gap-6 md:gap-7"
    >
      <div className="flex items-baseline gap-2.5 md:gap-3">
        <CourseHeading id="comments-title">{text.title}</CourseHeading>
        {data && (
          <span className="tabular text-base text-muted md:text-[18px]">
            {formatNumber(locale, total)}
          </span>
        )}
      </div>

      <CommentComposer
        label={text.write}
        submitLabel={text.post}
        text={text}
        onPost={(body) => post(body, null)}
      />

      {failed && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-muted">{text.error}</p>
          <Button variant="secondary" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}
      {!data && !failed && <CommentsSkeleton label={text.loading} />}
      {data && threads.length === 0 && (
        <p className="rounded-xl bg-surface px-5 py-8 text-center text-muted">
          {text.empty}
        </p>
      )}
      {threads.length > 0 && (
        <div
          aria-busy={loading}
          className={cn(
            "flex flex-col gap-6 pt-1 transition-opacity md:gap-7 md:pt-2",
            loading && "opacity-50",
          )}
        >
          {threads.map((thread) => (
            <CommentThreadList
              key={thread.id}
              locale={locale}
              comments={thread.comments}
              expanded={expanded.has(thread.id)}
              onToggle={() =>
                setExpanded((set) => {
                  const next = new Set(set);
                  if (!next.delete(thread.id)) next.add(thread.id);
                  return next;
                })
              }
              renderComment={renderComment(thread.id)}
              text={text}
            />
          ))}
        </div>
      )}
      {data && (
        <Pagination
          locale={locale}
          page={page}
          totalPages={data.totalPages}
          onSelect={changePage}
          labels={text.pagination}
          className="pt-1 md:pt-2"
        />
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
