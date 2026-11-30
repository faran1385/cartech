import { cacheLife } from "next/cache";
import mock from "@/mocks/course-detail.json";
import profile from "@/mocks/profile.json";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import type { Course } from "@/types/course";
import type {
  CourseDetail,
  CurriculumItem,
  CurriculumSection,
  Enrollment,
} from "@/types/course-detail";
import { queryCourses } from "./courses";

type Translated = Record<Locale, string>;

type MockItem = { id: string; title: Translated } & (
  | {
      kind: "video";
      durationSeconds: number;
      filesCount: number;
      freePreview?: boolean;
    }
  | { kind: "quiz"; questionsCount: number }
  | { kind: "exam" }
);

type MockOutline = {
  description: Record<Locale, string[]>;
  learn: Record<Locale, string[]>;
  preview: CourseDetail["preview"];
  ratingCounts: number[];
  sections: { id: string; title: Translated; items: MockItem[] }[];
};

const outlines = mock.courses as unknown as Record<
  string,
  MockOutline | undefined
>;

function allCourses(locale: string) {
  return queryCourses({ locale, pageSize: Number.MAX_SAFE_INTEGER }).items;
}

/** Star counts whose average is the course's rating. */
function spreadRatings({ rating, ratingCount }: Course) {
  const five = Math.round(ratingCount * Math.min(1, Math.max(0, rating - 4)));
  return [five, ratingCount - five, 0, 0, 0];
}

/**
 * An outline for a course that has none of its own: the lesson count and
 * length on its card, shared between three sections.
 */
function fromTemplate(course: Course, locale: Locale): CurriculumSection[] {
  const { template } = mock;
  const count = course.sessionsCount;
  const total = Math.round(course.durationMinutes * 60);
  const each = Math.floor(total / count);

  const videos: CurriculumItem[] = Array.from(
    { length: count },
    (_, index) => ({
      id: `l${index + 1}`,
      kind: "video",
      title: template.lessonTitle[locale].replace(
        "{number}",
        new Intl.NumberFormat(locale).format(index + 1),
      ),
      // The last lesson takes the remainder, so the total matches the card.
      durationSeconds: index === count - 1 ? total - each * (count - 1) : each,
      filesCount: index % 4 === 1 ? 1 : 0,
      freePreview: course.hasFreePreview && index < 2,
    }),
  );

  const size = Math.ceil(count / template.sectionTitles.length);
  return template.sectionTitles.map((title, index) => {
    const items = videos.slice(index * size, (index + 1) * size);
    if (index === template.sectionTitles.length - 1) {
      items.push({
        id: "exam",
        kind: "exam",
        title: template.examTitle[locale],
      });
    }
    return { id: `s${index + 1}`, title: title[locale], items };
  });
}

/**
 * Shared query logic. Used by BOTH the mock route handler
 * (app/api/courses/[slug]) and the course page.
 */
export function queryCourseDetail(
  slug: string,
  requested: string = defaultLocale,
): CourseDetail | null {
  const locale = isLocale(requested) ? requested : defaultLocale;
  const course = allCourses(locale).find((item) => item.slug === slug);
  if (!course) return null;

  const outline = outlines[slug];
  const text = outline ?? mock.template;

  return {
    ...course,
    description: text.description[locale],
    learn: text.learn[locale],
    preview: outline?.preview ?? null,
    ratingCounts: outline?.ratingCounts ?? spreadRatings(course),
    sections: outline
      ? outline.sections.map((section) => ({
          id: section.id,
          title: section.title[locale],
          items: section.items.map((item): CurriculumItem => {
            const title = item.title[locale];
            return item.kind === "video"
              ? { ...item, title, freePreview: item.freePreview ?? false }
              : { ...item, title };
          }),
        }))
      : fromTemplate(course, locale),
    faq: mock.faq[locale],
  };
}

/** Cached server-side read: the same for everyone. */
export async function getCourseDetail(slug: string, locale: string) {
  "use cache";
  cacheLife("hours");
  return queryCourseDetail(slug, locale);
}

/** Every course address, for prerendering. */
export function getCourseSlugs() {
  return allCourses(defaultLocale).map((course) => course.slug);
}

/**
 * Mock only: ?demo=enrolled shows the page of someone who owns the course.
 * The real answer comes from the signed-in session.
 */
export function queryEnrollment(
  course: CourseDetail,
  demo?: string,
): Enrollment | null {
  if (demo !== "enrolled") return null;
  const { defaultWatched, currentPercent } = mock.enrolled;
  const videos = course.sections
    .flatMap((section) => section.items)
    .filter((item) => item.kind === "video");
  const saved = profile.active.enrollments.find(
    (entry) => entry.courseId === course.id,
  );
  const watchedCount = Math.min(
    saved?.watchedCount ?? defaultWatched,
    videos.length,
  );
  const next = videos[watchedCount];
  const ratings = mock.enrolled.ratings as Record<string, number | undefined>;

  return {
    watchedCount,
    current: next
      ? { itemId: next.id, percent: watchedCount > 0 ? currentPercent : 0 }
      : null,
    rating: ratings[course.id] ?? null,
  };
}
