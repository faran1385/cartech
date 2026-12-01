import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CommentsSection } from "@/components/comments/comments-section";
import { AboutSection } from "@/components/course/about-section";
import { CertificateSection } from "@/components/course/certificate-section";
import { CourseHeading } from "@/components/course/course-heading";
import { CourseIntro } from "@/components/course/course-intro";
import { CoursePreview } from "@/components/course/course-preview";
import { Curriculum } from "@/components/course/curriculum";
import { EnrollCard } from "@/components/course/enroll-card";
import { RatingForm } from "@/components/course/rating-form";
import {
  RatingLocked,
  RatingSection,
} from "@/components/course/rating-section";
import { Accordion } from "@/components/ui/accordion";
import { Container } from "@/components/ui/container";
import {
  getCourseDetail,
  getCourseSlugs,
  queryEnrollment,
} from "@/lib/data/course-detail";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import {
  getCourseContent,
  getDictionary,
  getLocale,
  type CourseContent,
} from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";

type Props = PageProps<"/[locale]/courses/[slug]">;

export function generateStaticParams() {
  return getCourseSlugs().map((slug) => ({ slug }));
}

async function loadCourse(params: Props["params"]) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  return { locale, course: await getCourseDetail(slug, locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, course } = await loadCourse(params);
  if (!course) return {};
  const dict = await getDictionary(locale);
  return {
    title: course.title,
    description: course.shortDescription,
    openGraph: {
      type: "website",
      title: course.title,
      description: course.shortDescription,
      siteName: dict.brand.name,
      locale: locale === "fa" ? "fa_IR" : "en_US",
    },
  };
}

type PersonalProps = {
  locale: Locale;
  course: CourseDetail;
  text: CourseContent;
  searchParams: Props["searchParams"];
};

/**
 * What the person owns. Reading the request keeps it out of the prerendered
 * page; until it arrives, the visitor's version stands in its place.
 * ?demo=enrolled shows an owner while the data is mocked.
 */
async function getEnrollment({ course, searchParams }: PersonalProps) {
  const { demo } = await searchParams;
  return queryEnrollment(course, typeof demo === "string" ? demo : undefined);
}

async function PersonalCard(props: PersonalProps) {
  const enrollment = await getEnrollment(props);
  return <EnrollCard {...props} enrollment={enrollment} />;
}

async function PersonalCurriculum(props: PersonalProps) {
  const enrollment = await getEnrollment(props);
  return <Curriculum {...props} enrollment={enrollment} />;
}

async function PersonalRating({
  locked,
  ...props
}: PersonalProps & { locked: ReactNode }) {
  const enrollment = await getEnrollment(props);
  if (!enrollment) return locked;
  return (
    <RatingForm
      locale={props.locale}
      slug={props.course.slug}
      initialRating={enrollment.rating}
      labels={props.text.rating}
    />
  );
}

/** Course page. The same for everyone except the parts under <Suspense>. */
export default async function CoursePage({ params, searchParams }: Props) {
  const { locale, course } = await loadCourse(params);
  if (!course) notFound();
  const text = await getCourseContent(locale);
  const catalog = localizedHref(locale, "/courses");
  const personal = { locale, course, searchParams, text };

  const locked = <RatingLocked>{text.rating.locked}</RatingLocked>;

  return (
    <Container className="pt-1 pb-14 leading-[normal] md:pt-3 md:pb-[clamp(56px,7vw,96px)]">
      <nav aria-label={text.breadcrumb.label}>
        <ol className="flex flex-wrap items-center gap-x-1 text-[15px] text-muted">
          <li>
            <Link
              href={catalog}
              className="-ms-1 flex min-h-11 items-center gap-0.5 hover:text-foreground md:ms-0"
            >
              <ChevronLeft
                className="size-[18px] rtl:-scale-x-100 md:hidden"
                strokeWidth={1.75}
                aria-hidden
              />
              {text.breadcrumb.courses}
            </Link>
          </li>
          <li aria-hidden className="hidden md:block">
            <ChevronRight
              className="size-4 rtl:-scale-x-100"
              strokeWidth={1.75}
            />
          </li>
          <li
            aria-current="page"
            className="hidden font-medium text-foreground md:block"
          >
            {course.title}
          </li>
        </ol>
      </nav>

      {/* One column with the cover first; two columns with a sticky card. */}
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_392px] lg:gap-x-14">
        <div className="order-2 pt-6 lg:order-none lg:col-span-2 lg:pt-4 lg:pb-11">
          <CourseIntro locale={locale} course={course} text={text} />
        </div>
        <div className="order-1 mt-1 lg:order-none lg:col-start-1 lg:row-start-2 lg:mt-0">
          <CoursePreview locale={locale} course={course} text={text.preview} />
        </div>
        <aside
          aria-label={text.enroll.label}
          className="order-3 mt-6 lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:mt-0 lg:self-start"
        >
          <Suspense
            fallback={
              <EnrollCard
                locale={locale}
                course={course}
                enrollment={null}
                text={text}
              />
            }
          >
            <PersonalCard {...personal} />
          </Suspense>
        </aside>
        <div className="order-4 flex min-w-0 flex-col gap-14 pt-14 lg:order-none lg:col-start-1 lg:row-start-3 lg:gap-20 lg:pt-20">
          <AboutSection course={course} text={text.about} />
          <Suspense
            fallback={
              <Curriculum
                locale={locale}
                course={course}
                enrollment={null}
                text={text}
              />
            }
          >
            <PersonalCurriculum {...personal} />
          </Suspense>
          {course.hasCertificate && (
            <CertificateSection text={text.certificate} />
          )}
          <RatingSection locale={locale} course={course} text={text.rating}>
            <Suspense fallback={locked}>
              <PersonalRating {...personal} locked={locked} />
            </Suspense>
          </RatingSection>
          <section id="faq" className="flex flex-col gap-4 md:gap-6">
            <CourseHeading>{text.faq.title}</CourseHeading>
            <Accordion items={course.faq} />
          </section>
          <CommentsSection
            // Another course or language starts from fresh state.
            key={`${course.slug}-${locale}`}
            locale={locale}
            resource={`/courses/${course.slug}/comments`}
            text={text.comments}
          />
        </div>
      </div>
    </Container>
  );
}
