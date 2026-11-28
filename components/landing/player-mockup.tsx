import { cn } from "@/lib/cn";
import type { LandingContent } from "@/lib/i18n/server";
import { BrakeDrawing } from "./brake-drawing";
import { ScreenAnimation } from "./phones/screen-animation";

/** Chapter lengths of the segmented progress bar, in the order of the labels. */
const chapterSizes = [2, 3, 4, 3, 2];
/** The still picture is paused this far into the third chapter. */
const paused = { chapter: 2, fill: 45, position: "48.6%" };

/**
 * A picture of the course video player that plays through the lesson's chapters.
 * Not interactive. The data-player hooks drive phones/scenes/player.ts; without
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
          <BrakeDrawing className="absolute inset-x-0 top-[7%] h-[calc(93%-62px)] w-full overflow-visible opacity-35" />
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
                    style={{
                      transform: `scaleX(${
                        index < paused.chapter
                          ? 1
                          : index === paused.chapter
                            ? paused.fill / 100
                            : 0
                      })`,
                    }}
                  />
                </span>
              ))}
            </div>
            <span
              data-player="knob"
              className="absolute top-1/2 -mt-1.5 -ml-1.5 size-3 rounded-full bg-on-screen"
              style={{ left: paused.position }}
            />
            {/* Follows the knob; each chapter's label sits centred on it. */}
            <span
              data-player="labels"
              className="absolute bottom-3.5 h-[26px] w-0"
              style={{ left: paused.position }}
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
                      index !== paused.chapter && "invisible opacity-0",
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
