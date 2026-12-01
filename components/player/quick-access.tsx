"use client";

import { useEffect, useRef } from "react";
import { CurriculumSectionPanel } from "@/components/course/curriculum-section";
import { LessonRow, type LessonState } from "@/components/course/lesson-row";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent, WatchContent } from "@/lib/i18n/server";
import { rangesFromPercent, watchedShare } from "@/lib/player/ranges";
import { lessonKey } from "@/lib/player/key";
import { usePlayerStore } from "@/stores/player";
import type { CurriculumItem } from "@/types/course-detail";

export type PanelItem = {
  item: CurriculumItem;
  href: string;
  /** Watched according to the account, 0 to 100. */
  percent: number;
  locked: boolean;
};

export type PanelSection = { id: string; title: string; items: PanelItem[] };

export type QuickAccessProps = {
  locale: Locale;
  slug: string;
  currentId: string;
  /** false for a visitor, who has no progress. */
  owner: boolean;
  sections: PanelSection[];
  text: WatchContent["panel"];
  rowText: CourseContent["curriculum"];
};

/** Above this, one continuous bar reads better than a mark per video. */
const MOST_MARKS = 30;

const fill = (
  template: string,
  locale: Locale,
  watched: number,
  total: number,
) =>
  template
    .replace("{watched}", formatNumber(locale, watched))
    .replace("{total}", formatNumber(locale, total));

/**
 * Every section and lesson of the course, with how far each has been watched:
 * what the account says, joined with what was played in this browser.
 */
export function QuickAccess({
  locale,
  slug,
  currentId,
  owner,
  sections,
  text,
  rowText,
}: QuickAccessProps) {
  const records = usePlayerStore((state) => state.lessons);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void usePlayerStore.persist.rehydrate();
  }, []);

  // Brings the current lesson into the list's view, without moving the page.
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !row || box.scrollHeight <= box.clientHeight) return;
    const offset =
      row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (offset < 0 || offset > box.clientHeight - row.offsetHeight) {
      box.scrollTop += offset - box.clientHeight / 3;
    }
  }, [currentId]);

  function percentOf({ item, percent, locked }: PanelItem) {
    if (item.kind !== "video" || locked) return 0;
    if (percent >= 100) return 100;
    const played = records[lessonKey(slug, item.id)]?.watched ?? [];
    const { durationSeconds } = item;
    return watchedShare(
      [...rangesFromPercent(percent, durationSeconds), ...played],
      durationSeconds,
    );
  }

  const withProgress = sections.map((section) => ({
    ...section,
    items: section.items.map((entry) => ({
      ...entry,
      watched: percentOf(entry),
    })),
  }));
  const videos = withProgress
    .flatMap((section) => section.items)
    .filter(({ item }) => item.kind === "video");
  const done = videos.filter(({ watched }) => watched === 100).length;

  function stateOf(item: CurriculumItem, locked: boolean, watched: number) {
    let state: LessonState;
    if (locked) state = { kind: "locked" };
    else if (!owner) state = { kind: "preview" };
    else if (watched === 100) state = { kind: "done" };
    else if (watched > 0) state = { kind: "watching", percent: watched };
    else state = { kind: "todo" };
    return state;
  }

  return (
    <div className="overflow-hidden rounded-[20px] border border-border md:rounded-3xl">
      <div className="flex flex-col gap-3.5 px-4 pt-5 pb-4 md:px-6 md:pt-6 md:pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="text-[18px] font-bold">{text.title}</h2>
          {owner && (
            <p className="tabular text-[14px] text-muted">
              {fill(text.watched, locale, done, videos.length)}
            </p>
          )}
        </div>
        {owner && (
          <div aria-hidden className="flex h-1.5 gap-[3px]">
            {videos.length <= MOST_MARKS ? (
              videos.map(({ item, watched }) => (
                <span
                  key={item.id}
                  className={cn(
                    "flex-1 rounded-[3px]",
                    watched === 100 ? "bg-brand-action" : "bg-border",
                  )}
                />
              ))
            ) : (
              <span className="flex-1 overflow-hidden rounded-[3px] bg-border">
                <span
                  className="block h-full bg-brand-action"
                  style={{ width: `${(done / videos.length) * 100}%` }}
                />
              </span>
            )}
          </div>
        )}
      </div>
      <div
        ref={list}
        data-lenis-prevent
        className="border-t border-border min-[68.75rem]:max-h-[min(640px,calc(100dvh-180px))] min-[68.75rem]:overflow-y-auto"
      >
        {withProgress.map((section) => {
          const own = section.items.filter(({ item }) => item.kind === "video");
          const here = section.items.some(({ item }) => item.id === currentId);
          return (
            <CurriculumSectionPanel
              // Opens when the lesson on screen moves into it.
              key={`${section.id}-${here}`}
              title={section.title}
              meta={fill(
                text.sectionMeta,
                locale,
                own.filter(({ watched }) => watched === 100).length,
                own.length,
              )}
              defaultOpen={here}
            >
              <ul>
                {section.items.map(({ item, href, locked, watched }) => (
                  <li key={item.id}>
                    <LessonRow
                      locale={locale}
                      item={item}
                      href={href}
                      current={item.id === currentId}
                      state={stateOf(item, locked, watched)}
                      text={rowText}
                    />
                  </li>
                ))}
              </ul>
            </CurriculumSectionPanel>
          );
        })}
      </div>
    </div>
  );
}
