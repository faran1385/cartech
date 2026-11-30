import { Lock, Star } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatCount, formatNumber, formatRating } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";
import { CourseHeading } from "./course-heading";

type Props = {
  locale: Locale;
  course: Pick<CourseDetail, "rating" | "ratingCount" | "ratingCounts">;
  text: CourseContent["rating"];
  /** The person's own stars, or why they cannot give any. */
  children: ReactNode;
};

export function RatingLocked({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-3 text-[14px] leading-[1.5] text-muted md:items-center md:text-[15px]">
      <Lock className="size-5 flex-none" strokeWidth={1.75} aria-hidden />
      {children}
    </p>
  );
}

/** The average, how the stars are spread, and the person's own rating. */
export function RatingSection({ locale, course, text, children }: Props) {
  const rating = formatRating(locale, course.rating);
  const total = course.ratingCounts.reduce((sum, count) => sum + count, 0);

  return (
    <section id="rating" className="flex flex-col gap-6 md:gap-7">
      <CourseHeading>{text.title}</CourseHeading>
      <div className="tabular flex flex-wrap items-center gap-x-8 gap-y-5 md:gap-x-16 md:gap-y-7">
        <div className="flex flex-col gap-2 md:gap-2.5">
          <span className="sr-only">
            {text.summary.replace("{rating}", rating)}
          </span>
          <span
            aria-hidden
            className="text-[52px] leading-none font-bold ltr:tracking-[-0.04em] md:text-[64px]"
          >
            {rating}
          </span>
          <div aria-hidden className="flex gap-[3px]">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  "size-[18px] md:size-5",
                  star <= Math.round(course.rating)
                    ? "fill-warning text-warning"
                    : "text-muted",
                )}
                strokeWidth={1.5}
              />
            ))}
          </div>
          <span className="text-[14px] text-muted">
            {formatCount(locale, text.count, course.ratingCount)}
          </span>
        </div>
        <ul className="flex max-w-[520px] min-w-0 flex-[1_1_200px] flex-col gap-1.5 md:flex-[1_1_300px] md:gap-2">
          {course.ratingCounts.map((count, index) => {
            const stars = 5 - index;
            return (
              <li
                key={stars}
                className="flex items-center gap-2.5 text-[13px] text-muted md:gap-3 md:text-[14px]"
              >
                <span className="sr-only">
                  {text.bar[count === 1 ? "one" : "other"]
                    .replace("{stars}", formatNumber(locale, stars))
                    .replace("{count}", formatNumber(locale, count))}
                </span>
                <span aria-hidden className="flex w-8 items-center gap-1">
                  {formatNumber(locale, stars)}
                  <Star className="size-[13px] fill-current" aria-hidden />
                </span>
                <span
                  aria-hidden
                  className="h-2 flex-1 overflow-hidden rounded-full bg-border"
                >
                  <span
                    className="block h-full rounded-full bg-brand-action"
                    style={{
                      width: `${total ? (count / total) * 100 : 0}%`,
                    }}
                  />
                </span>
                <span aria-hidden className="w-8 text-end">
                  {formatNumber(locale, count)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="border-t border-border pt-5 md:pt-6">{children}</div>
    </section>
  );
}
