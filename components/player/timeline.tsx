import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { Chapter } from "@/types/watch";

/** Seconds an arrow key moves. */
export const STEP = 5;

type Props = {
  locale: Locale;
  time: number;
  duration: number;
  /** How far the video has loaded, in seconds. */
  loaded: number;
  chapters: Chapter[];
  labels: { seek: string; timeText: string };
  onSeek: (seconds: number) => void;
};

export function chapterAt(chapters: Chapter[], seconds: number) {
  return chapters.findLast((chapter) => chapter.startSeconds <= seconds);
}

const share = (value: number, start: number, length: number) =>
  `${Math.min(1, Math.max(0, (value - start) / length)) * 100}%`;

/**
 * The progress bar, one segment per chapter. Press or drag anywhere to move;
 * the arrow keys step, Page Up and Page Down jump between chapters. Time runs
 * left to right in every language, as on other video players.
 */
export function Timeline({
  locale,
  time,
  duration,
  loaded,
  chapters,
  labels,
  onSeek,
}: Props) {
  /** Where the pointer is, 0 to 1. */
  const [hover, setHover] = useState<number | null>(null);
  const parts = chapters.length ? chapters : [{ startSeconds: 0, title: "" }];
  const hoverTime = hover === null ? null : hover * duration;

  function ratio(event: PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = chapters.find((item) => item.startSeconds > time + 1);
    // A little way into a chapter, "previous" means its own start.
    const previous = chapters.findLast((item) => item.startSeconds < time - 2);
    const moves: Record<string, number> = {
      ArrowLeft: time - STEP,
      ArrowDown: time - STEP,
      ArrowRight: time + STEP,
      ArrowUp: time + STEP,
      PageUp: next?.startSeconds ?? duration,
      PageDown: previous?.startSeconds ?? 0,
      Home: 0,
      End: duration,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    event.stopPropagation();
    onSeek(moves[event.key]);
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={labels.seek}
      aria-valuemin={0}
      aria-valuemax={duration}
      aria-valuenow={Math.floor(time)}
      aria-valuetext={labels.timeText
        .replace("{time}", formatClock(locale, Math.floor(time)))
        .replace("{total}", formatClock(locale, duration))
        .replace("{chapter}", chapterAt(chapters, time)?.title ?? "")}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const at = ratio(event);
        setHover(at);
        onSeek(at * duration);
      }}
      onPointerMove={(event) => {
        const at = ratio(event);
        setHover(at);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          onSeek(at * duration);
        }
      }}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") setHover(null);
      }}
      onPointerLeave={() => setHover(null)}
      onPointerCancel={() => setHover(null)}
      className="relative flex h-8 cursor-pointer touch-none items-center gap-[3px] rounded-sm focus-visible:outline-screen-accent md:h-7"
    >
      {parts.map((chapter, index) => {
        const start = chapter.startSeconds;
        const length = (parts[index + 1]?.startSeconds ?? duration) - start;
        const pointed =
          hoverTime !== null &&
          hoverTime >= start &&
          hoverTime < start + length;
        return (
          <span
            key={start}
            style={{ flexGrow: length }}
            className={cn(
              "relative h-1 basis-0 overflow-hidden rounded-[2px] bg-on-screen/25 transition-[height]",
              pointed && "h-2",
            )}
          >
            <span
              className="absolute inset-y-0 left-0 bg-on-screen/30"
              style={{ width: share(loaded, start, length) }}
            />
            <span
              className="absolute inset-y-0 left-0 bg-screen-accent"
              style={{ width: share(time, start, length) }}
            />
          </span>
        );
      })}
      {hover !== null && hoverTime !== null && (
        <span
          aria-hidden
          dir="auto"
          // Shifted by its own share, so it never leaves the bar.
          style={{ left: `${hover * 100}%`, translate: `-${hover * 100}% 0` }}
          className="tabular pointer-events-none absolute bottom-full mb-0.5 rounded-sm bg-on-screen px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-screen"
        >
          {chapterAt(chapters, hoverTime)?.title}
          {chapters.length > 0 && " · "}
          <bdi dir="ltr">{formatClock(locale, Math.floor(hoverTime))}</bdi>
        </span>
      )}
    </div>
  );
}
