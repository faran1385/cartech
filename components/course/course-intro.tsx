import { Clock, SquarePlay, Star } from "lucide-react";
import {
  formatCount,
  formatDuration,
  formatNumber,
  formatRating,
} from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";

type Props = {
  locale: Locale;
  course: CourseDetail;
  text: Pick<CourseContent, "meta" | "teacher">;
};

const itemClass = "flex items-center gap-[5px] whitespace-nowrap md:gap-1.5";
const iconClass = "size-[15px] md:size-[17px]";

/** Title, short description, teacher and the facts under them. */
export function CourseIntro({ locale, course, text }: Props) {
  const rating = formatRating(locale, course.rating);

  return (
    <div className="flex flex-col gap-3 md:gap-5">
      <h1 className="text-[28px] leading-[1.1] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[clamp(40px,4.4vw,60px)] md:leading-[1.02] md:ltr:tracking-[-0.04em] md:rtl:leading-[1.3]">
        {course.title}
      </h1>
      <div className="flex flex-col gap-1.5">
        <p className="max-w-[720px] leading-[1.55] text-muted rtl:leading-[1.85] md:text-[19px]">
          {course.shortDescription}
        </p>
        <p className="text-[14px] text-muted md:text-[15px]">
          {text.teacher.replace("{name}", course.teacher)}
        </p>
      </div>
      <div className="tabular flex flex-wrap gap-x-[18px] gap-y-1.5 text-[14px] font-medium text-muted md:gap-x-7 md:text-[15px]">
        <a href="#rating" className={`${itemClass} text-foreground`}>
          <Star
            className={`${iconClass} fill-warning text-warning`}
            strokeWidth={1.5}
            aria-hidden
          />
          <span className="sr-only">
            {text.meta.ratingLabel.replace("{rating}", rating)}
          </span>
          <span aria-hidden>{rating}</span>
          <span className="font-normal text-muted">
            {formatCount(locale, text.meta.ratings, course.ratingCount)}
          </span>
        </a>
        <span className={itemClass}>
          <Clock className={iconClass} strokeWidth={1.75} aria-hidden />
          {formatDuration(locale, course.durationMinutes, text.meta)}
        </span>
        <span className={itemClass}>
          <SquarePlay className={iconClass} strokeWidth={1.75} aria-hidden />
          {text.meta.lessons.other.replace(
            "{count}",
            formatNumber(locale, course.sessionsCount),
          )}
        </span>
      </div>
    </div>
  );
}
