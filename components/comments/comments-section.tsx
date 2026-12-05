"use client";

import { useRef, useState } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { CourseHeading } from "@/components/course/course-heading";
import { Button } from "@/components/ui/button";
import { useComments } from "@/hooks/use-comments";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import { CommentCount } from "./comment-count";
import { CommentList } from "./comment-list";
import { CommentsAnnouncer } from "./comments-announcer";
import { CommentsPager } from "./comments-pager";
import { CommentsProvider } from "./comments-provider";
import { CommentsSkeleton } from "./comments-skeleton";
import { CommentsTotalReporter } from "./comments-total-reporter";
import { NewCommentBox } from "./new-comment-box";
import { ScrollToComment } from "./scroll-to-comment";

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

/**
 * The frame of a comments section. It owns only the page and what the server
 * sent for it. Replying, editing, folding, highlighting and the rest live in
 * the parts that show them (see comments-store.ts), so none of it renders
 * this component or the list.
 */
export function CommentsSection({
  locale,
  resource,
  text,
  videoDuration,
  onTotal,
}: Props) {
  useRenderCount("Comments shell");
  const video = videoDuration !== undefined;
  const [page, setPage] = useState(1);
  const { data, loading, failed, retry } = useComments(resource, locale, page);
  const section = useRef<HTMLElement>(null);

  return (
    <CommentsProvider
      locale={locale}
      resource={resource}
      text={text}
      videoDuration={videoDuration}
      setPage={setPage}
    >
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
          {data && <CommentCount locale={locale} total={data.total} />}
        </div>

        <NewCommentBox />

        {failed && (
          <div role="alert" className="flex flex-col items-start gap-3">
            <p className="text-muted">{text.error}</p>
            <Button variant="secondary" onClick={retry}>
              {text.retry}
            </Button>
          </div>
        )}
        {!data && !failed && <CommentsSkeleton label={text.loading} />}
        {data && (
          <CommentList
            threads={data.threads}
            page={data.page}
            loading={loading}
          />
        )}
        {data && (
          <CommentsPager
            page={page}
            totalPages={data.totalPages}
            onPage={setPage}
            section={section}
          />
        )}
        <CommentsAnnouncer />
        {data && <CommentsTotalReporter total={data.total} onTotal={onTotal} />}
        <ScrollToComment data={data} />
      </section>
    </CommentsProvider>
  );
}
