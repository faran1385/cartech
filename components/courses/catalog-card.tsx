import { Award, Clock, Play, SquarePlay, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  formatDuration,
  formatNumber,
  formatPrice,
  formatRating,
} from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { CoursesContent } from "@/lib/i18n/server";
import type { Course } from "@/types/course";
import { CourseArtwork } from "./course-artwork";

type Props = {
  course: Course;
  locale: Locale;
  labels: CoursesContent["card"];
};

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="flex items-center gap-[5px] whitespace-nowrap md:gap-1.5">
      {icon}
      {children}
    </span>
  );
}

/** Course list card: cover, description, facts and price. */
export function CatalogCard({ course, locale, labels }: Props) {
  const rating = formatRating(locale, course.rating);
  const ratingCount = formatNumber(locale, course.ratingCount);
  const iconProps = {
    className: "size-4",
    strokeWidth: 1.75,
    "aria-hidden": true,
  } as const;

  return (
    <Link
      href={localizedHref(locale, `/courses/${course.slug}`)}
      className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-border bg-background transition-colors hover:border-brand md:rounded-3xl"
    >
      <div className="relative">
        <CourseArtwork name={course.artwork} />
        {course.hasFreePreview && (
          <span className="absolute start-3.5 top-3.5 flex h-7 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold text-brand-action md:start-4 md:top-4">
            <Play className="size-3 fill-current" strokeWidth={0} aria-hidden />
            {labels.preview}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3.5 p-5 md:gap-4 min-[1140px]:p-6">
        <div className="flex flex-col gap-1.5 md:gap-2">
          <h2 className="text-[18px] leading-[1.25] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5] md:text-[20px] md:leading-[1.2] md:rtl:leading-[1.5]">
            {course.title}
          </h2>
          <p className="line-clamp-2 text-[14px] leading-[1.5] text-muted rtl:leading-[1.8] md:text-[15px] md:rtl:leading-[1.8]">
            {course.shortDescription}
          </p>
        </div>
        <div className="tabular flex flex-wrap gap-x-3.5 gap-y-1 text-[13px] font-medium text-muted rtl:gap-x-2 md:gap-y-1.5 min-[1140px]:ltr:gap-x-4 min-[1140px]:ltr:text-[14px]">
          <Meta icon={<Clock {...iconProps} />}>
            {formatDuration(locale, course.durationMinutes, labels)}
          </Meta>
          <Meta icon={<SquarePlay {...iconProps} />}>
            {labels.lessons.replace(
              "{count}",
              formatNumber(locale, course.sessionsCount),
            )}
          </Meta>
          <span className="sr-only">
            {labels.rating
              .replace("{rating}", rating)
              .replace("{count}", ratingCount)}
          </span>
          <span aria-hidden className="text-foreground">
            <Meta
              icon={
                <Star
                  {...iconProps}
                  className="size-4 fill-warning text-warning"
                />
              }
            >
              {rating}
              <span className="font-normal text-muted">({ratingCount})</span>
            </Meta>
          </span>
        </div>
        {/* Pinned to the bottom, so prices line up across a row. */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3.5 md:pt-4">
          <span className="tabular text-[17px] font-bold md:text-[18px]">
            {formatPrice(locale, course.price, course.currency)}
          </span>
          {course.hasCertificate && (
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
              <Award
                className="size-4 text-brand-action"
                strokeWidth={1.75}
                aria-hidden
              />
              {labels.certificate}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
