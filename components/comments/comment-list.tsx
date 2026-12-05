"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import type { Comment, CommentThread as ThreadData } from "@/types/comment";
import { CommentThread } from "./comment-thread";
import { useCommentsConfig, useCommentsStore } from "./comments-provider";

// One array for every thread started in this visit, so memo can skip them.
const NO_COMMENTS: Comment[] = [];

type Props = {
  threads: ThreadData[];
  page: number;
  loading: boolean;
};

/**
 * The threads of this page, with the ones started in this visit above them.
 * It only knows which threads exist; each thread brings its own replies.
 */
export function CommentList({ threads, page, loading }: Props) {
  useRenderCount("Comment list");
  const { text } = useCommentsConfig();
  const started = useCommentsStore((state) => state.started);
  // New threads are the newest, so they open the first page.
  const fresh = page === 1 ? [...started].reverse() : [];

  if (threads.length + fresh.length === 0) {
    return (
      <p className="rounded-xl bg-surface px-5 py-8 text-center text-muted">
        {text.empty}
      </p>
    );
  }

  return (
    <div
      aria-busy={loading}
      className={cn(
        "flex flex-col gap-6 pt-1 transition-opacity md:gap-7 md:pt-2",
        loading && "opacity-50",
      )}
    >
      {fresh.map((id) => (
        <CommentThread key={id} threadId={id} comments={NO_COMMENTS} />
      ))}
      {threads.map((thread) => (
        <CommentThread
          key={thread.id}
          threadId={thread.id}
          comments={thread.comments}
        />
      ))}
    </div>
  );
}
