import { cacheLife } from "next/cache";
import mock from "@/mocks/watch.json";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/format";
import type {
  CourseDetail,
  CurriculumItem,
  Enrollment,
} from "@/types/course-detail";
import type { Lesson, SubtitleTrack } from "@/types/watch";
import { queryCourseDetail } from "./course-detail";

type Translated = Record<Locale, string>;

type LessonExtra = {
  chapters?: { at: number; title: Translated }[];
  files?: Translated[];
};

const lessons = mock.lessons as Record<string, LessonExtra | undefined>;

export type VideoItem = Extract<CurriculumItem, { kind: "video" }>;

export function videosOf(course: CourseDetail) {
  return course.sections
    .flatMap((section) => section.items)
    .filter((item): item is VideoItem => item.kind === "video");
}

/**
 * Shared query logic. Used by BOTH the mock route handler
 * (app/api/courses/[slug]/lessons/[lesson]) and the watch page. The media is
 * the same placeholder for every lesson.
 */
export function queryLesson(
  slug: string,
  lessonId: string,
  requested: string = defaultLocale,
): Lesson | null {
  const locale = isLocale(requested) ? requested : defaultLocale;
  const course = queryCourseDetail(slug, locale);
  const item = course && videosOf(course).find(({ id }) => id === lessonId);
  if (!item) return null;

  const key = `${slug}/${lessonId}`;
  const extra = lessons[key];
  const { durationSeconds, filesCount } = item;

  return {
    id: lessonId,
    video: {
      durationSeconds,
      poster: mock.poster,
      qualities: mock.qualities,
      subtitles: mock.subtitles as SubtitleTrack[],
      chapters: (extra?.chapters ?? mock.template.chapters).map(
        ({ at, title }) => ({
          startSeconds: Math.round(at * durationSeconds),
          title: title[locale],
        }),
      ),
      downloadUrl: mock.downloadable.includes(key)
        ? mock.qualities[0].sources[0].src
        : null,
    },
    files: Array.from({ length: filesCount }, (_, index) => ({
      id: `${lessonId}-${index + 1}`,
      name:
        extra?.files?.[index]?.[locale] ??
        mock.file.name[locale].replace(
          "{number}",
          formatNumber(locale, index + 1),
        ),
      sizeBytes: mock.file.sizeBytes,
      url: mock.file.url,
    })),
  };
}

/** Cached server-side read: the same for everyone who may watch. */
export async function getLesson(
  slug: string,
  lessonId: string,
  locale: string,
) {
  "use cache";
  cacheLife("hours");
  return queryLesson(slug, lessonId, locale);
}

/** Owners watch everything; others only the free previews. */
export function canWatch(item: VideoItem, enrollment: Enrollment | null) {
  return !!enrollment || item.freePreview;
}

/** Without the media and files, for someone who may not watch. */
export function withheld(lesson: Lesson): Lesson {
  return { id: lesson.id, video: null, files: [] };
}

/**
 * The lesson to open: the one asked for, otherwise where an owner left off, or
 * the first free preview for a visitor.
 */
export function pickLesson(
  course: CourseDetail,
  enrollment: Enrollment | null,
  requested?: string,
) {
  const videos = videosOf(course);
  const wanted = [requested, enrollment?.current?.itemId];
  return (
    wanted
      .map((id) => videos.find((item) => item.id === id))
      .find((item) => item !== undefined) ??
    videos.find((item) => canWatch(item, enrollment)) ??
    videos[0]
  );
}

/** How much of a video the account says was watched, 0 to 100. */
export function watchedPercent(
  course: CourseDetail,
  enrollment: Enrollment | null,
  lessonId: string,
) {
  if (!enrollment) return 0;
  const index = videosOf(course).findIndex(({ id }) => id === lessonId);
  if (index >= 0 && index < enrollment.watchedCount) return 100;
  const { current } = enrollment;
  return current?.itemId === lessonId ? current.percent : 0;
}
