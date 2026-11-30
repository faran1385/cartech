import { formatCount, formatDuration } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type {
  CourseDetail,
  CurriculumItem,
  CurriculumSection,
  Enrollment,
} from "@/types/course-detail";
import { CourseHeading } from "./course-heading";
import { CurriculumSectionPanel } from "./curriculum-section";
import { LessonRow, type LessonState } from "./lesson-row";

type Props = {
  locale: Locale;
  course: CourseDetail;
  /** null for a visitor: everything but the free previews is locked. */
  enrollment: Enrollment | null;
  text: Pick<CourseContent, "curriculum" | "meta">;
};

function itemStates(
  items: CurriculumItem[],
  enrollment: Enrollment | null,
): Map<string, LessonState> {
  let video = 0;
  return new Map(
    items.map((item): [string, LessonState] => {
      const index = item.kind === "video" ? video++ : -1;
      if (!enrollment) {
        const free = item.kind === "video" && item.freePreview;
        return [item.id, { kind: free ? "preview" : "locked" }];
      }
      if (index >= 0 && index < enrollment.watchedCount) {
        return [item.id, { kind: "done" }];
      }
      const { current } = enrollment;
      if (current?.itemId === item.id && current.percent > 0) {
        return [item.id, { kind: "watching", percent: current.percent }];
      }
      return [item.id, { kind: "todo" }];
    }),
  );
}

function sectionMeta(
  locale: Locale,
  { items }: CurriculumSection,
  text: Props["text"],
) {
  let seconds = 0;
  let videos = 0;
  for (const item of items) {
    if (item.kind !== "video") continue;
    videos += 1;
    seconds += item.durationSeconds;
  }
  let count = formatCount(locale, text.curriculum.lessons, videos);
  if (items.some((item) => item.kind === "exam")) {
    count = text.curriculum.withExam.replace("{lessons}", count);
  } else if (items.some((item) => item.kind === "quiz")) {
    count = text.curriculum.withQuiz.replace("{lessons}", count);
  }
  return `${count} · ${formatDuration(locale, Math.round(seconds / 60), text.meta)}`;
}

export function Curriculum({ locale, course, enrollment, text }: Props) {
  const states = itemStates(
    course.sections.flatMap((section) => section.items),
    enrollment,
  );
  const watch = localizedHref(locale, `/learn/${course.slug}`);
  const summary = [
    formatCount(locale, text.curriculum.sections, course.sections.length),
    formatCount(locale, text.curriculum.lessons, course.sessionsCount),
    formatDuration(locale, course.durationMinutes, text.meta),
  ].join(" · ");

  return (
    <section id="curriculum" className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col gap-1.5 md:flex-row md:flex-wrap md:items-baseline md:justify-between md:gap-x-6">
        <CourseHeading>{text.curriculum.title}</CourseHeading>
        <p className="tabular text-[14px] text-muted md:text-[15px]">
          {summary}
        </p>
      </div>
      <div className="overflow-hidden rounded-xl border border-border md:rounded-[20px]">
        {course.sections.map((section, index) => (
          <CurriculumSectionPanel
            key={section.id}
            title={section.title}
            meta={sectionMeta(locale, section, text)}
            defaultOpen={index < 2}
          >
            <ul>
              {section.items.map((item) => (
                <li key={item.id}>
                  <LessonRow
                    locale={locale}
                    item={item}
                    state={states.get(item.id) ?? { kind: "locked" }}
                    href={
                      item.kind === "video"
                        ? `${watch}?lesson=${item.id}`
                        : `${watch}/exam/${item.id}`
                    }
                    text={text.curriculum}
                  />
                </li>
              ))}
            </ul>
          </CurriculumSectionPanel>
        ))}
      </div>
    </section>
  );
}
