import { Award, Clock, Paperclip, SquarePlay } from "lucide-react";
import { formatCount, formatDuration } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";

type Props = {
  locale: Locale;
  course: CourseDetail;
  text: Pick<CourseContent, "includes" | "meta">;
};

export function CourseIncludes({ locale, course, text }: Props) {
  const { includes } = text;
  const hasFiles = course.sections.some((section) =>
    section.items.some((item) => item.kind === "video" && item.filesCount > 0),
  );
  const rows = [
    {
      icon: Clock,
      label: includes.video.replace(
        "{duration}",
        formatDuration(locale, course.durationMinutes, text.meta),
      ),
    },
    {
      icon: SquarePlay,
      label: formatCount(locale, includes.lessons, course.sessionsCount),
    },
    ...(hasFiles ? [{ icon: Paperclip, label: includes.files }] : []),
    ...(course.hasCertificate
      ? [{ icon: Award, label: includes.certificate }]
      : []),
  ];

  return (
    <div className="flex flex-col border-t border-border pt-4 md:pt-6">
      <h2 className="pb-1.5 text-[14px] font-bold md:pb-2 md:text-[15px]">
        {includes.title}
      </h2>
      <ul>
        {rows.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="tabular flex min-h-10 items-center gap-3 text-[15px] md:min-h-9"
          >
            <Icon
              className="size-[18px] flex-none text-brand-action"
              strokeWidth={1.75}
              aria-hidden
            />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
