"use client";

import { useId, useState } from "react";
import { CommentsSection } from "@/components/comments/comments-section";
import { TabList } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { CourseContent } from "@/lib/i18n/server";
import { QuickAccess, type QuickAccessProps } from "./quick-access";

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

type Tab = "lessons" | "comments";

/**
 * The course content and the lesson's comments. Phones show one at a time under
 * tabs; wider screens show both, in their places in the page's grid.
 */
export function LessonExtras({ panel, comments }: Props) {
  const id = useId();
  const [chosen, setTab] = useState<Tab>("lessons");
  const [total, setTotal] = useState<{ of: string; value: number } | null>(
    null,
  );
  const { locale, text } = panel;
  const tab = comments ? chosen : "lessons";
  const count = total && total.of === comments?.resource ? total.value : null;

  return (
    <>
      {comments && (
        <div className="mt-7 border-b border-border px-6 md:hidden">
          <TabList<Tab>
            label={text.sections}
            id={id}
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "lessons", label: text.lessonsTab },
              {
                value: "comments",
                label:
                  count === null
                    ? comments.text.title
                    : `${comments.text.title} ${formatNumber(locale, count)}`,
              },
            ]}
          />
        </div>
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
        <QuickAccess {...panel} />
      </aside>
      {comments && (
        <div
          id={`${id}-panel-comments`}
          className={cn(
            "min-w-0 px-6 pt-6 pb-14 [grid-area:comments] md:px-0 md:pt-14 md:pb-0",
            tab !== "comments" && "max-md:hidden",
          )}
        >
          <CommentsSection
            // Another lesson starts from fresh state.
            key={comments.resource}
            locale={locale}
            resource={comments.resource}
            text={comments.text}
            videoDuration={comments.duration}
            onTotal={(value) => setTotal({ of: comments.resource, value })}
          />
        </div>
      )}
    </>
  );
}
