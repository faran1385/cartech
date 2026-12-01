import { CircleCheck, Play } from "lucide-react";
import Link from "next/link";
import { CourseArtwork } from "@/components/courses/course-artwork";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { ProfileContent } from "@/lib/i18n/server";
import { lessonHref } from "@/lib/watch-href";
import type { EnrolledCourse } from "@/types/profile";
import { ShowCertificatesButton } from "./show-certificates-button";

type Props = {
  locale: Locale;
  course: EnrolledCourse;
  hasCertificate: boolean;
  text: ProfileContent["courses"];
};

const actionClass = "mt-auto h-12 w-full font-bold";

export function EnrolledCourseCard({
  locale,
  course,
  hasCertificate,
  text,
}: Props) {
  const { watchedCount, lessonsCount } = course;
  const status =
    watchedCount >= lessonsCount
      ? "completed"
      : watchedCount > 0
        ? "inProgress"
        : "notStarted";
  const courseHref = localizedHref(locale, `/courses/${course.slug}`);
  const watchHref = lessonHref(locale, course.slug, null, true);
  const watched = text.watched
    .replace("{watched}", formatNumber(locale, watchedCount))
    .replace("{total}", formatNumber(locale, lessonsCount));

  return (
    <article className="flex flex-1 flex-col overflow-hidden rounded-[20px] border border-border transition-colors hover:border-brand md:rounded-3xl">
      <div className="relative">
        <CourseArtwork name={course.artwork} />
        <span className="absolute start-3.5 top-3.5 flex h-7 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold md:start-4 md:top-4">
          {status === "completed" && (
            <CircleCheck className="size-3.5 text-success" aria-hidden />
          )}
          {text.status[status]}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
        <h3 className="text-xl leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]">
          <Link href={courseHref} className="hover:text-brand-action">
            {course.title}
          </Link>
        </h3>
        <div className="flex flex-col gap-2.5">
          {/* One mark per lesson. */}
          <div aria-hidden className="flex h-1 gap-[3px]">
            {Array.from({ length: lessonsCount }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "flex-1 rounded-[2px]",
                  index < watchedCount ? "bg-brand-action" : "bg-border",
                )}
              />
            ))}
          </div>
          <span className="tabular text-[14px] font-medium text-muted">
            {watched}
          </span>
        </div>
        {status !== "completed" ? (
          <Button href={watchHref} className={actionClass}>
            {status === "inProgress" && (
              // Points the way the text reads.
              <Play
                className="size-4 fill-current rtl:-scale-x-100"
                aria-hidden
              />
            )}
            {status === "inProgress" ? text.continue : text.start}
          </Button>
        ) : hasCertificate ? (
          <ShowCertificatesButton className={actionClass}>
            {text.certificate}
          </ShowCertificatesButton>
        ) : (
          <Button href={courseHref} variant="secondary" className={actionClass}>
            {text.open}
          </Button>
        )}
      </div>
    </article>
  );
}
