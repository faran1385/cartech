import { Award } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatDuration, formatNumber } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { Course } from "@/types/course";
import { CourseArtwork } from "./course-artwork";

export type CourseCardLabels = {
  /** Contains {count}. */
  lessons: string;
  duration: string;
  minutesOnly: string;
  minutesDigits: number;
  preview: string;
  certificate: string;
};

type Props = {
  course: Course;
  locale: Locale;
  labels: CourseCardLabels;
  className?: string;
};

export function CourseCard({ course, locale, labels, className }: Props) {
  const lessons = labels.lessons.replace(
    "{count}",
    formatNumber(locale, course.sessionsCount),
  );

  return (
    <Link
      href={localizedHref(locale, `/courses/${course.slug}`)}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-border transition-colors hover:border-brand md:rounded-3xl",
        className,
      )}
    >
      <CourseArtwork name={course.artwork} />
      <div className="flex flex-1 flex-col gap-3 px-5 pt-[18px] pb-5 md:p-6">
        <h3 className="text-[18px] leading-[1.25] font-bold ltr:tracking-[-0.01em] rtl:leading-[1.5] md:text-[22px] md:leading-[normal] md:ltr:tracking-[-0.02em]">
          {course.title}
        </h3>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="tabular text-[14px] font-medium text-muted">
            {lessons} · {formatDuration(locale, course.durationMinutes, labels)}
          </span>
          {course.hasFreePreview && (
            <span className="text-[13px] font-medium text-brand-action">
              {labels.preview}
            </span>
          )}
        </div>
        {/* Pinned to the bottom, so these line up across cards of equal height. */}
        <div className="mt-auto flex flex-col gap-3">
          {/* One mark per lesson; the first is the free preview. */}
          <div aria-hidden className="flex h-1 gap-[3px]">
            {Array.from({ length: course.sessionsCount }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "flex-1 rounded-[2px]",
                  index === 0 && course.hasFreePreview
                    ? "bg-brand-action"
                    : "bg-border",
                )}
              />
            ))}
          </div>
          {course.hasCertificate && (
            <span className="flex items-center gap-2 text-[14px] font-medium text-muted">
              <Award
                className="size-[18px] text-brand-action"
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
