import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogCount } from "@/components/courses/catalog-count";
import { CatalogResults } from "@/components/courses/catalog-results";
import { CatalogSkeleton } from "@/components/courses/catalog-skeleton";
import { CatalogToolbar } from "@/components/courses/catalog-toolbar";
import { Container } from "@/components/ui/container";
import { getCourses } from "@/lib/data/courses";
import { formatCount } from "@/lib/format";
import { getCoursesContent, getDictionary, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const [text, dict] = await Promise.all([
    getCoursesContent(locale),
    getDictionary(locale),
  ]);
  return {
    title: text.title,
    description: text.metaDescription,
    openGraph: {
      type: "website",
      title: text.title,
      description: text.metaDescription,
      siteName: dict.brand.name,
      locale: locale === "fa" ? "fa_IR" : "en_US",
    },
  };
}

/** Course list. The heading is prerendered; the results follow the URL. */
export default async function CoursesPage({
  searchParams,
}: PageProps<"/[locale]/courses">) {
  const locale = await getLocale();
  const text = await getCoursesContent(locale);
  const { total } = await getCourses({ locale, pageSize: 1 });

  return (
    <Container className="flex flex-col gap-6 pt-6 pb-14 leading-[normal] md:pt-[clamp(32px,4vw,48px)] md:pb-[clamp(48px,6vw,88px)]">
      <CatalogToolbar
        title={text.title}
        description={text.description}
        count={
          <Suspense fallback={null}>
            <CatalogCount
              locale={locale}
              labels={text.count}
              searchParams={searchParams}
            />
          </Suspense>
        }
        applyLabel={formatCount(locale, text.filters.apply, total)}
        text={{
          sort: text.sort,
          categories: text.categories,
          filters: text.filters,
        }}
      />
      <Suspense fallback={<CatalogSkeleton label={text.loading} />}>
        <CatalogResults
          locale={locale}
          text={text}
          searchParams={searchParams}
        />
      </Suspense>
    </Container>
  );
}
