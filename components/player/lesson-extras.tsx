"use client";

import { memo, useCallback, useId, useState } from "react";
import { CommentsSection } from "@/components/comments/comments-section";
import { cn } from "@/lib/cn";
import type { CourseContent } from "@/lib/i18n/server";
import { useCommentTotalStore } from "@/stores/comment-total";
import { LessonTabs, type LessonTab } from "./lesson-tabs";
import { QuickAccess, type QuickAccessProps } from "./quick-access";

// Switching tabs only changes classes here; neither panel needs to render.
const LessonPanel = memo(QuickAccess);
const LessonComments = memo(CommentsSection);

type Props = {
  panel: QuickAccessProps;
  /** null while the lesson is locked. */
  comments: {
    /** API path of this lesson's comments. */
    resource: string;
    duration: number;
    text: CourseContent["comments"];
  } | null;
};

/**
 * The course content and the lesson's comments. Phones show one at a time under
 * tabs; wider screens show both, in their places in the page's grid.
 */
export function LessonExtras({ panel, comments }: Props) {
  const id = useId();
  const [chosen, setTab] = useState<LessonTab>("lessons");
  const { locale, text } = panel;
  const tab = comments ? chosen : "lessons";
  const resource = comments?.resource;
  // The same function while the lesson is, so the comments do not re-render.
  const report = useCallback(
    (value: number) => {
      if (resource) useCommentTotalStore.getState().report(resource, value);
    },
    [resource],
  );

  return (
    <>
      {comments && (
        <LessonTabs
          id={id}
          value={tab}
          onChange={setTab}
          locale={locale}
          label={text.sections}
          lessonsLabel={text.lessonsTab}
          commentsLabel={comments.text.title}
          resource={comments.resource}
        />
      )}
      <aside
        id={`${id}-panel-lessons`}
        aria-label={text.label}
        className={cn(
          "min-w-0 self-stretch px-6 pt-6 [grid-area:aside] md:px-0 md:pt-10 min-[68.75rem]:sticky min-[68.75rem]:top-6 min-[68.75rem]:self-start min-[68.75rem]:pt-0",
          !comments && "max-md:pb-14",
          tab !== "lessons" && "max-md:hidden",
          tab === "lessons" && "max-md:pb-14",
        )}
      >
        <LessonPanel {...panel} />
      </aside>
      {comments && (
        <div
          id={`${id}-panel-comments`}
          className={cn(
            "min-w-0 px-6 pt-6 pb-14 [grid-area:comments] md:px-0 md:pt-14 md:pb-0",
            tab !== "comments" && "max-md:hidden",
          )}
        >
          <LessonComments
            // Another lesson starts from fresh state.
            key={comments.resource}
            locale={locale}
            resource={comments.resource}
            text={comments.text}
            videoDuration={comments.duration}
            onTotal={report}
          />
        </div>
      )}
    </>
  );
}
