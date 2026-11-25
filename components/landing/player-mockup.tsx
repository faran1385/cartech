import type { LandingContent } from "@/lib/i18n/server";

/** Chapter lengths of the segmented progress bar; `fill` is how much has played. */
const chapters = [
  { size: 2, fill: 100 },
  { size: 3, fill: 100 },
  { size: 4, fill: 45 },
  { size: 3, fill: 0 },
  { size: 2, fill: 0 },
];

/** A still picture of the course video player. Not interactive. */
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
      <div className="relative flex aspect-[16/10] items-center justify-center bg-screen md:aspect-video">
        <span className="flex size-[52px] items-center justify-center rounded-full border-[1.5px] border-on-screen/75 text-on-screen md:size-14">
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
          className="absolute inset-x-3.5 bottom-3.5 h-1 md:inset-x-4"
        >
          <div className="flex h-1 gap-1">
            {chapters.map((chapter, index) => (
              <span
                key={index}
                className="overflow-hidden rounded-[2px] bg-on-screen/25"
                style={{ flex: chapter.size }}
              >
                <span
                  className="block h-full bg-screen-accent"
                  style={{ width: `${chapter.fill}%` }}
                />
              </span>
            ))}
          </div>
          <span className="absolute start-[48.6%] top-1/2 -ms-1.5 -mt-1.5 size-3 rounded-full bg-on-screen" />
          <span className="absolute start-[48.6%] bottom-3.5 flex w-0 justify-center">
            <span className="flex h-[26px] items-center rounded-[8px] bg-on-screen px-2.5 text-[12px] font-medium whitespace-nowrap text-screen">
              {text.chapter}
            </span>
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3.5 py-3 leading-[normal] md:px-4 md:py-3.5">
        <span className="text-[15px] font-bold">{text.lesson}</span>
        <span className="tabular text-[13px] text-muted">{text.position}</span>
      </div>
    </div>
  );
}
