import { cn } from "@/lib/cn";
import type { LandingContent } from "@/lib/i18n/server";
import { LessonDrawing } from "./lesson/lesson-drawing";
import { ScreenAnimation } from "./phones/screen-animation";

/**
 * Chapter lengths of the segmented progress bar, in the order of the labels.
 * These are the seconds each one runs for in lesson-scene.ts.
 */
const chapterSizes = [4.5, 8.9, 5.9, 6.9, 10.7];

/**
 * A picture of the course video player that plays through the whole lesson. Not
 * interactive. The data-player hooks drive phones/scenes/player.ts; without
 * it this is a paused video.
 */
export function PlayerMockup({
  text,
}: {
  text: LandingContent["courses"]["player"];
}) {
  return (
    <div
      aria-hidden
      className="w-full overflow-hidden rounded-2xl border border-border bg-elevated"
    >
      <ScreenAnimation scene="player">
        <div className="relative flex aspect-[16/10] w-full items-center justify-center bg-screen text-on-screen md:aspect-video">
          <LessonDrawing className="absolute inset-0 size-full" />
          <span
            data-player="button"
            className="relative flex size-[52px] items-center justify-center rounded-full border-[1.5px] border-on-screen/75 bg-screen/60 md:size-14"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 md:size-[22px]"
            >
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
          {/* Media timelines run left to right in every language. */}
          <div
            dir="ltr"
            data-player="bar"
            className="absolute inset-x-3.5 bottom-3.5 h-1 md:inset-x-4"
          >
            <div data-player="track" className="flex h-1 gap-1">
              {chapterSizes.map((size, index) => (
                <span
                  key={index}
                  data-player="chapter"
                  data-size={size}
                  className="overflow-hidden rounded-[2px] bg-on-screen/25"
                  style={{ flex: size }}
                >
                  <span
                    data-player="fill"
                    className="block h-full origin-left bg-screen-accent"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
              ))}
            </div>
            <span
              data-player="knob"
              className="absolute top-1/2 left-0 -mt-1.5 -ml-1.5 size-3 rounded-full bg-on-screen"
            />
            {/* Follows the knob; each chapter's label sits centred on it. */}
            <span
              data-player="labels"
              // Starts far enough in that the first label is not cut off.
              className="absolute bottom-3.5 left-14 h-[26px] w-0"
            >
              {text.chapters.map((chapter, index) => (
                <span
                  key={chapter}
                  className="absolute inset-y-0 -inset-x-[120px] flex justify-center"
                >
                  <span
                    data-player="label"
                    dir="auto"
                    className={cn(
                      "flex h-full items-center rounded-[8px] bg-on-screen px-2.5 text-[12px] font-medium whitespace-nowrap text-screen",
                      index > 0 && "invisible opacity-0",
                    )}
                  >
                    {chapter}
                  </span>
                </span>
              ))}
            </span>
          </div>
        </div>
      </ScreenAnimation>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3.5 py-3 leading-[normal] md:px-4 md:py-3.5">
        <span className="text-[15px] font-bold">{text.lesson}</span>
        <span className="tabular text-[13px] text-muted">{text.position}</span>
      </div>
    </div>
  );
}
