import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import { LessonExtras } from "@/components/player/lesson-extras";
import { LessonFiles } from "@/components/player/lesson-files";
import { LessonHeading } from "@/components/player/lesson-heading";
import { LockedLesson } from "@/components/player/locked-lesson";
import { PlayerHeader } from "@/components/player/player-header";
import { PlayerSlot } from "@/components/player/player-slot";
import {
  lessonAreaClass,
  playerAreaClass,
  watchGridClass,
} from "@/components/player/watch-layout";
import { WatchSkeleton } from "@/components/player/watch-skeleton";
import {
  getCourseDetail,
  getCourseSlugs,
  queryEnrollment,
} from "@/lib/data/course-detail";
import {
  canWatch,
  getLesson,
  pickLesson,
  videosOf,
  watchedPercent,
  withheld,
} from "@/lib/data/watch";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import {
  getCourseContent,
  getDictionary,
  getLocale,
  getWatchContent,
} from "@/lib/i18n/server";
import { lessonKey } from "@/lib/player/key";
import { lessonHref } from "@/lib/watch-href";
import type { CourseDetail, CurriculumItem } from "@/types/course-detail";

type Props = PageProps<"/[locale]/learn/[slug]">;

export function generateStaticParams() {
  return getCourseSlugs().map((slug) => ({ slug }));
}

async function loadCourse(params: Props["params"]) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  return { locale, course: await getCourseDetail(slug, locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course } = await loadCourse(params);
  if (!course) return {};
  // Lessons are for people who open them from the course, not for search.
  return { title: course.title, robots: { index: false } };
}

type LessonProps = {
  locale: Locale;
  course: CourseDetail;
  searchParams: Props["searchParams"];
};

/** Which lesson, and what this person may see of it: depends on the request. */
async function Lesson({ locale, course, searchParams }: LessonProps) {
  const query = await searchParams;
  const one = (value: string | string[] | undefined) =>
    typeof value === "string" ? value : undefined;

  const enrollment = queryEnrollment(course, one(query.demo));
  const owner = !!enrollment;
  const item = pickLesson(course, enrollment, one(query.lesson));
  const found = item && (await getLesson(course.slug, item.id, locale));
  if (!item || !found) notFound();
  const lesson = canWatch(item, enrollment) ? found : withheld(found);

  const [text, courseText] = await Promise.all([
    getWatchContent(locale),
    getCourseContent(locale),
  ]);
  const courseHref =
    localizedHref(locale, `/courses/${course.slug}`) +
    (owner ? "?demo=enrolled" : "");

  const locked = (entry: CurriculumItem) =>
    !owner && !(entry.kind === "video" && entry.freePreview);
  const items = course.sections.flatMap((section) => section.items);
  const index = items.findIndex(({ id }) => id === item.id);
  /** Quizzes and the exam have no page for someone who cannot open them. */
  const around = (entry: CurriculumItem | undefined) =>
    entry && (entry.kind === "video" || !locked(entry))
      ? lessonHref(locale, course.slug, entry, owner)
      : null;
  const videos = videosOf(course);
  const section = course.sections.find((entry) =>
    entry.items.some(({ id }) => id === item.id),
  );
  const key = lessonKey(course.slug, item.id);

  return (
    <div className={watchGridClass}>
      <div className={playerAreaClass}>
        {lesson.video ? (
          <PlayerSlot
            key={`${key}-${locale}`}
            session={{
              player: {
                lessonKey: key,
                locale,
                video: lesson.video,
                watchedPercent: watchedPercent(course, enrollment, item.id),
                text: text.player,
              },
              title: item.title,
              course: course.title,
              href: lessonHref(locale, course.slug, item, owner),
              courseHref,
            }}
          />
        ) : (
          <LockedLesson courseHref={courseHref} text={text.lesson} />
        )}
      </div>
      <div className={lessonAreaClass}>
        <LessonHeading
          locale={locale}
          title={item.title}
          section={section?.title ?? ""}
          number={videos.findIndex(({ id }) => id === item.id) + 1}
          total={videos.length}
          previousHref={around(items[index - 1])}
          nextHref={around(items[index + 1])}
          prefetchNext={items[index + 1]?.kind === "video"}
          text={text.lesson}
        />
        <LessonFiles locale={locale} files={lesson.files} text={text.lesson} />
      </div>
      <LessonExtras
        panel={{
          locale,
          slug: course.slug,
          currentId: item.id,
          owner,
          sections: course.sections.map((entry) => ({
            id: entry.id,
            title: entry.title,
            items: entry.items.map((row) => ({
              item: row,
              href: lessonHref(locale, course.slug, row, owner),
              percent: watchedPercent(course, enrollment, row.id),
              locked: locked(row),
            })),
          })),
          text: text.panel,
          rowText: courseText.curriculum,
        }}
        comments={
          lesson.video
            ? {
                resource: `/courses/${course.slug}/lessons/${item.id}/comments`,
                duration: lesson.video.durationSeconds,
                text: courseText.comments,
              }
            : null
        }
      />
    </div>
  );
}

type HeaderProps = Omit<ComponentProps<typeof PlayerHeader>, "courseHref"> & {
  courseHref: string;
  searchParams: Props["searchParams"];
};

/** Mock only: the way back keeps showing the course as its owner sees it. */
async function OwnerHeader({
  searchParams,
  courseHref,
  ...props
}: HeaderProps) {
  const { demo } = await searchParams;
  const query = demo === "enrolled" ? "?demo=enrolled" : "";
  return <PlayerHeader {...props} courseHref={courseHref + query} />;
}

/** Watch page. The header is prerendered; the lesson follows the request. */
export default async function WatchPage({ params, searchParams }: Props) {
  const { locale, course } = await loadCourse(params);
  if (!course) notFound();
  const [dict, text] = await Promise.all([
    getDictionary(locale),
    getWatchContent(locale),
  ]);

  const header = {
    locale,
    dict,
    title: course.title,
    courseHref: localizedHref(locale, `/courses/${course.slug}`),
    text: text.header,
  };

  return (
    <>
      <Suspense fallback={<PlayerHeader {...header} />}>
        <OwnerHeader {...header} searchParams={searchParams} />
      </Suspense>
      <main className="flex-1 leading-[normal]">
        <Suspense fallback={<WatchSkeleton label={text.player.loading} />}>
          <Lesson locale={locale} course={course} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
