import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatCount, formatNumber, formatPrice } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { CourseDetail, Enrollment } from "@/types/course-detail";
import { BasketButton } from "./basket-button";
import { CourseIncludes } from "./course-includes";

type Props = {
  locale: Locale;
  course: CourseDetail;
  enrollment: Enrollment | null;
  text: Pick<CourseContent, "enroll" | "includes" | "meta">;
};

const noteClass =
  "text-[14px] leading-[1.5] text-muted rtl:leading-[1.8] md:text-[15px]";

function Offer({ locale, course, text }: Omit<Props, "enrollment">) {
  const free = course.sections
    .flatMap((section) => section.items)
    .filter((item) => item.kind === "video" && item.freePreview).length;

  return (
    <div className="flex flex-col gap-3.5 md:gap-4">
      <span className="tabular text-[30px] leading-none font-bold ltr:tracking-[-0.03em] md:text-[36px]">
        {formatPrice(locale, course.price, course.currency)}
      </span>
      <BasketButton
        courseId={course.id}
        basketHref={localizedHref(locale, "/basket")}
        labels={text.enroll}
      />
      <p className={noteClass}>
        {free > 0
          ? formatCount(locale, text.enroll.freeNote, free)
          : text.enroll.note}
      </p>
    </div>
  );
}

function Progress({
  locale,
  course,
  enrollment,
  text,
}: Omit<Props, "enrollment"> & { enrollment: Enrollment }) {
  const items = course.sections.flatMap((section) => section.items);
  const total = items.filter((item) => item.kind === "video").length;
  const { watchedCount, current } = enrollment;
  const next = items.find((item) => item.id === current?.itemId);
  const label =
    watchedCount >= total
      ? text.enroll.review
      : watchedCount === 0
        ? text.enroll.start
        : text.enroll.continue;
  const watch = localizedHref(locale, `/learn/${course.slug}`);

  return (
    <div className="flex flex-col gap-3.5 md:gap-4">
      <p className="flex items-center gap-1.5 text-[15px] font-bold">
        <CircleCheck
          className="size-5 text-success"
          strokeWidth={1.75}
          aria-hidden
        />
        {text.enroll.enrolled}
      </p>
      <div className="flex flex-col gap-2.5">
        <p className="tabular text-[14px] text-muted md:text-[15px]">
          {text.enroll.progress
            .replace("{watched}", formatNumber(locale, watchedCount))
            .replace("{total}", formatNumber(locale, total))}
        </p>
        {/* One mark per lesson. */}
        <div aria-hidden className="flex h-1.5 gap-[3px]">
          {Array.from({ length: total }, (_, index) => (
            <span
              key={index}
              className={cn(
                "flex-1 rounded-[3px]",
                index < watchedCount ? "bg-brand-action" : "bg-border",
              )}
            />
          ))}
        </div>
      </div>
      <Button
        href={next ? `${watch}?lesson=${next.id}` : watch}
        // The player page is not built yet.
        prefetch={false}
        className="h-[52px] w-full md:h-14 md:text-[17px] md:font-bold"
      >
        {label}
      </Button>
      {next && (
        <p className={noteClass}>
          {text.enroll.upNext.replace("{title}", next.title)}
        </p>
      )}
    </div>
  );
}

/** Price and basket for a visitor; progress for someone who owns the course. */
export function EnrollCard({ enrollment, ...props }: Props) {
  return (
    <div className="flex flex-col gap-5 rounded-[20px] bg-surface p-5 md:gap-6 md:rounded-3xl md:p-7 lg:border lg:border-border lg:bg-background">
      {enrollment ? (
        <Progress {...props} enrollment={enrollment} />
      ) : (
        <Offer {...props} />
      )}
      <CourseIncludes {...props} />
    </div>
  );
}
