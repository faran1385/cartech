import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ExamResultView } from "@/components/exam/exam-result-view";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCourseDetail,
  getCourseSlugs,
  queryEnrollment,
} from "@/lib/data/course-detail";
import { getExamIds, parseScenario, queryExamPlace } from "@/lib/data/exam";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import { getExamContent, getLocale } from "@/lib/i18n/server";

type Props = PageProps<"/[locale]/learn/[slug]/exam/[exam]/result">;

export function generateStaticParams() {
  return getCourseSlugs().flatMap((slug) =>
    getExamIds(slug).map((exam) => ({ slug, exam })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug, exam }, locale] = await Promise.all([params, getLocale()]);
  const place = queryExamPlace(slug, exam, locale);
  return place ? { title: place.title, robots: { index: false } } : {};
}

const one = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

async function Body({
  locale,
  params,
  searchParams,
}: {
  locale: Locale;
  params: Props["params"];
  searchParams: Props["searchParams"];
}) {
  const [{ slug, exam }, query] = await Promise.all([params, searchParams]);
  const course = await getCourseDetail(slug, locale);
  const place = queryExamPlace(slug, exam, locale);
  if (!course || !place) notFound();
  const demo = one(query.demo);
  if (!queryEnrollment(course, demo)) {
    redirect(localizedHref(locale, `/courses/${slug}`));
  }
  const text = await getExamContent(locale);
  return (
    <ExamResultView
      locale={locale}
      slug={slug}
      exam={exam}
      title={place.title}
      courseTitle={course.title}
      courseHref={localizedHref(locale, `/courses/${slug}?demo=${demo}`)}
      carry={{ demo, scenario: parseScenario(one(query.exam)) }}
      text={text.result}
      wait={text.wait}
    />
  );
}

/** What came of an attempt. */
export default async function ExamResultPage({ params, searchParams }: Props) {
  const locale = await getLocale();
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-6 py-16">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-40 w-full max-w-xl" />
        </div>
      }
    >
      <Body locale={locale} params={params} searchParams={searchParams} />
    </Suspense>
  );
}
