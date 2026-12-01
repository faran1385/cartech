import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { WatchContent } from "@/lib/i18n/server";

type Props = {
  locale: Locale;
  title: string;
  section: string;
  /** Among the course's videos, from 1. */
  number: number;
  total: number;
  /** null at either end of the course, or where it is locked. */
  previousHref: string | null;
  nextHref: string | null;
  /** The exam page is not built yet, so it is not fetched ahead. */
  prefetchNext: boolean;
  text: WatchContent["lesson"];
};

const buttonClass =
  "h-12 flex-1 gap-1.5 rounded-md px-4 text-[15px] md:flex-none";

/** Where this lesson is in the course, its name and the lessons around it. */
export function LessonHeading({
  locale,
  title,
  section,
  number,
  total,
  previousHref,
  nextHref,
  prefetchNext,
  text,
}: Props) {
  return (
    <div className="flex flex-col gap-4 pt-5 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-x-6 md:pt-7">
      <div className="flex min-w-0 flex-col gap-1.5 md:gap-2">
        <p className="tabular text-[14px] text-muted md:text-[15px]">
          {text.position
            .replace("{section}", section)
            .replace("{number}", formatNumber(locale, number))
            .replace("{total}", formatNumber(locale, total))}
        </p>
        <h1 className="text-[26px] leading-[1.15] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.5] md:text-[clamp(28px,3vw,36px)]">
          {title}
        </h1>
      </div>
      {(previousHref || nextHref) && (
        <nav aria-label={text.navigation} className="flex gap-2">
          {previousHref && (
            <Button
              href={previousHref}
              variant="secondary"
              className={buttonClass}
            >
              <ChevronLeft
                className="size-[18px] rtl:-scale-x-100"
                strokeWidth={1.75}
                aria-hidden
              />
              <span className="md:hidden">{text.previousShort}</span>
              <span className="hidden md:inline">{text.previous}</span>
            </Button>
          )}
          {nextHref && (
            <Button
              href={nextHref}
              prefetch={prefetchNext ? undefined : false}
              className={`${buttonClass} md:px-5 md:font-bold`}
            >
              {text.next}
              <ChevronRight
                className="size-[18px] rtl:-scale-x-100"
                strokeWidth={2}
                aria-hidden
              />
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}
