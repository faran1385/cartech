import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import { ExamIntro } from "@/components/exam/exam-intro";
import { PlayerHeader } from "@/components/player/player-header";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCourseDetail,
  getCourseSlugs,
  queryEnrollment,
} from "@/lib/data/course-detail";
import { getExamIds, parseScenario, queryExam } from "@/lib/data/exam";
import { examHref } from "@/lib/exam/href";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import {
  getDictionary,
  getExamContent,
  getLocale,
  getWatchContent,
} from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";

type Props = PageProps<"/[locale]/learn/[slug]/exam/[exam]">;

export function generateStaticParams() {
  return getCourseSlugs().flatMap((slug) =>
    getExamIds(slug).map((exam) => ({ slug, exam })),
  );
}

async function load(params: Props["params"]) {
  const [{ slug, exam }, locale] = await Promise.all([params, getLocale()]);
  return { slug, exam, locale, course: await getCourseDetail(slug, locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, exam, locale } = await load(params);
  const info = queryExam({
    slug,
    examId: exam,
    locale,
    scenario: "fresh",
  });
  return info ? { title: info.title, robots: { index: false } } : {};
}

const one = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

type BodyProps = {
  locale: Locale;
  slug: string;
  exam: string;
  course: CourseDetail;
  searchParams: Props["searchParams"];
};

/** Who is asking and where they stand: depends on the request. */
async function Body({ locale, slug, exam, course, searchParams }: BodyProps) {
  const query = await searchParams;
  const demo = one(query.demo);
  const scenario = parseScenario(one(query.exam));

  // The exam belongs to the people who own the course.
  if (!queryEnrollment(course, demo)) {
    redirect(localizedHref(locale, `/courses/${slug}`));
  }
  const info = queryExam({ slug, examId: exam, locale, scenario });
  if (!info) notFound();

  const text = await getExamContent(locale);
  const carry = { demo, scenario };
  const courseHref = localizedHref(locale, `/courses/${slug}?demo=${demo}`);
  const certificateId = info.passed?.certificateId;

  return (
    <ExamIntro
      locale={locale}
      course={course.title}
      info={info}
      text={text}
      hrefs={{
        start: examHref(locale, slug, exam, "take", carry),
        course: courseHref,
        certificate: certificateId
          ? localizedHref(locale, `/certificate/${certificateId}`)
          : null,
      }}
    />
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

function IntroSkeleton() {
  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-6 py-16">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-12 w-full max-w-md" />
      <Skeleton className="h-24 w-full max-w-xl" />
    </div>
  );
}

/** Exam intro. The header is prerendered; the rest follows the request. */
export default async function ExamIntroPage({ params, searchParams }: Props) {
  const { slug, exam, locale, course } = await load(params);
  if (!course) notFound();
  const [dict, text] = await Promise.all([
    getDictionary(locale),
    getWatchContent(locale),
  ]);

  const header = {
    locale,
    dict,
    title: course.title,
    courseHref: localizedHref(locale, `/courses/${slug}`),
    text: text.header,
  };

  return (
    <>
      <Suspense fallback={<PlayerHeader {...header} />}>
        <OwnerHeader {...header} searchParams={searchParams} />
      </Suspense>
      <main className="flex-1 leading-[normal]">
        <Suspense fallback={<IntroSkeleton />}>
          <Body
            locale={locale}
            slug={slug}
            exam={exam}
            course={course}
            searchParams={searchParams}
          />
        </Suspense>
      </main>
    </>
  );
}
