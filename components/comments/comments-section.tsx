"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CourseHeading } from "@/components/course/course-heading";
import { SceneMessage } from "@/components/character/scene-message";
import { CommentEmptyScene } from "./empty-scene/comment-empty-scene";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useComments } from "@/hooks/use-comments";
import { cn } from "@/lib/cn";
import type { ThreadRow } from "@/lib/comments/tree";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import { editComment, postComment } from "@/services/comments";
import { useAuthStore } from "@/stores/auth";
import { usePlaybackStore } from "@/stores/playback";
import type {
  Comment,
  CommentEditResponse,
  CommentThread,
  RichBlock,
} from "@/types/comment";
import { CommentComposer } from "./comment-composer";
import { commentDomId, CommentItem } from "./comment-item";
import { CommentThreadList } from "./comment-thread";
import { CommentsSkeleton } from "./comments-skeleton";

type Props = {
  locale: Locale;
  /** API path of these comments, such as "/courses/{slug}/comments". */
  resource: string;
  text: CourseContent["comments"];
  /**
   * Given for a video's comments: times in them jump there, and authors can
   * change what they wrote.
   */
  videoDuration?: number;
  /** Told the number of comments, once known. */
  onTotal?: (total: number) => void;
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

export function CommentsSection({
  locale,
  resource,
  text,
  videoDuration,
  onTotal,
}: Props) {
  const video = videoDuration !== undefined;
  const [page, setPage] = useState(1);
  const { data, loading, failed, retry } = useComments(resource, locale, page);
  const [editing, setEditing] = useState<string | null>(null);
  /** Changes saved in this visit; the mock server does not keep them. */
  const [edits, setEdits] = useState<Record<string, CommentEditResponse>>({});
  const user = useAuthStore((state) => state.user);
  const [posted, setPosted] = useState<Posted[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [highlighted, setHighlighted] = useState<string | null>(null);
  /** A comment to bring into view once it is on the page. */
  const [target, setTarget] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const section = useRef<HTMLElement>(null);

  const threads = (data ? withPosted(data.threads, posted, data.page) : []).map(
    (thread) => ({
      id: thread.id,
      comments: thread.comments.map((comment) => ({
        ...comment,
        ...edits[comment.id],
      })),
    }),
  );
  const total = (data?.total ?? 0) + posted.length;

  const known = data ? total : null;
  const report = useEffectEvent((value: number) => onTotal?.(value));
  useEffect(() => {
    if (known !== null) report(known);
  }, [known]);

  const timestamps = video
    ? {
        duration: videoDuration,
        label: text.jumpTo,
        onSelect: usePlaybackStore.getState().jumpTo,
      }
    : undefined;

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
    const comment = await postComment(resource, {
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

  async function save(id: string, body: RichBlock[]) {
    const saved = await editComment(resource, id, body);
    setEdits((all) => ({ ...all, [id]: saved }));
    setEditing(null);
    setAnnouncement(text.saved);
    setTarget(id);
  }

  function changePage(next: number) {
    setPage(next);
    setReplyTo(null);
    setEditing(null);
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
          onReply={() => {
            setEditing(null);
            setReplyTo(replying ? null : id);
          }}
          onShowParent={show}
          onEdit={
            video && row.comment.author.id === "me"
              ? () => {
                  setReplyTo(null);
                  setEditing(id);
                }
              : undefined
          }
          timestamps={timestamps}
          editor={
            editing === id ? (
              <div className="max-w-[640px] pt-1">
                <CommentComposer
                  locale={locale}
                  video={video}
                  label={text.editLabel}
                  submitLabel={text.save}
                  failureText={text.saveError}
                  text={text}
                  initial={row.comment.body}
                  onCancel={() => setEditing(null)}
                  onPost={(body) => save(id, body)}
                />
              </div>
            ) : undefined
          }
          text={text}
        >
          {replying && (
            <div className="max-w-[640px] pt-1">
              <CommentComposer
                locale={locale}
                video={video}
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
      className="flex scroll-mt-[calc(var(--scroll-offset,var(--header-height))+16px)] flex-col gap-6 md:gap-7"
    >
      <div
        className={cn(
          "flex items-baseline gap-2.5 md:gap-3",
          // On phones the watch page's tab already says this.
          video && "max-md:sr-only",
        )}
      >
        <CourseHeading id="comments-title">{text.title}</CourseHeading>
        {data && (
          <span className="tabular text-base text-muted md:text-[18px]">
            {formatNumber(locale, total)}
          </span>
        )}
      </div>

      {data && threads.length === 0 && !composerOpen ? (
        <SceneMessage
          scene={<CommentEmptyScene />}
          title={text.emptyTitle}
          action={
            <Button
              className="h-[52px] px-6 font-bold"
              onClick={() => setComposerOpen(true)}
            >
              {text.emptyAction}
            </Button>
          }
        >
          {text.emptyText}
        </SceneMessage>
      ) : (
        <CommentComposer
          locale={locale}
          video={video}
          label={text.write}
          submitLabel={text.post}
          text={text}
          autoFocus={composerOpen && data !== null && threads.length === 0}
          onPost={(body) => post(body, null)}
        />
      )}

      {failed && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-muted">{text.error}</p>
          <Button variant="secondary" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}
      {!data && !failed && <CommentsSkeleton label={text.loading} />}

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
