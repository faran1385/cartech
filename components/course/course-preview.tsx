import { CourseArtwork } from "@/components/courses/course-artwork";
import { formatClock } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";
import { PreviewPlayer } from "./preview-player";

type Props = {
  locale: Locale;
  course: CourseDetail;
  text: CourseContent["preview"];
};

/** The cover, with the free preview video when the course has one. */
export function CoursePreview({ locale, course, text }: Props) {
  const { preview } = course;

  return (
    <div className="relative overflow-hidden rounded-[20px] md:rounded-3xl">
      <CourseArtwork
        name={course.artwork}
        className="aspect-[16/10] md:aspect-video [&>svg]:h-[68%] [&>svg]:-translate-y-[9%]"
      />
      {preview && (
        <>
          <span className="absolute start-3.5 top-3.5 flex h-7 items-center rounded-full border border-border bg-background px-3 text-xs font-bold text-brand-action md:start-5 md:top-5">
            {text.badge}
          </span>
          <div className="absolute inset-x-4 bottom-3.5 flex flex-col gap-2 md:inset-x-6 md:bottom-5 md:gap-2.5">
            <div className="tabular flex items-center justify-between text-[13px] font-medium md:text-[14px]">
              <span>{text.title}</span>
              <bdi dir="ltr">
                {formatClock(locale, preview.durationSeconds)}
              </bdi>
            </div>
            <div aria-hidden className="flex h-1 gap-[3px]">
              {[17, 63, 61, 19].map((size) => (
                <span
                  key={size}
                  className="rounded-[2px] bg-muted/35"
                  style={{ flexGrow: size }}
                />
              ))}
            </div>
          </div>
          <PreviewPlayer videoUrl={preview.videoUrl} labels={text} />
        </>
      )}
    </div>
  );
}
