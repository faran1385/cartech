"use client";

import { TabList } from "@/components/ui/tabs";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { useCommentTotalStore } from "@/stores/comment-total";

export type LessonTab = "lessons" | "comments";

type Props = {
  id: string;
  value: LessonTab;
  onChange: (tab: LessonTab) => void;
  locale: Locale;
  label: string;
  lessonsLabel: string;
  commentsLabel: string;
  /** Whose count to show. */
  resource: string;
};

/** Phones only: the tabs. The comment count lives here, not in the page. */
export function LessonTabs({
  id,
  value,
  onChange,
  locale,
  label,
  lessonsLabel,
  commentsLabel,
  resource,
}: Props) {
  const count = useCommentTotalStore((state) =>
    state.total?.of === resource ? state.total.value : null,
  );

  return (
    <div className="mt-7 border-b border-border px-6 md:hidden">
      <TabList<LessonTab>
        label={label}
        id={id}
        value={value}
        onChange={onChange}
        tabs={[
          { value: "lessons", label: lessonsLabel },
          {
            value: "comments",
            label:
              count === null
                ? commentsLabel
                : `${commentsLabel} ${formatNumber(locale, count)}`,
          },
        ]}
      />
    </div>
  );
}
