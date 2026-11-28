import { SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { toCatalogQuery, type CatalogSearchParams } from "@/lib/data/catalog";
import { getCourses } from "@/lib/data/courses";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { CoursesContent } from "@/lib/i18n/server";
import { CatalogCard } from "./catalog-card";
import { catalogGridClass } from "./catalog-grid";

type Props = {
  locale: Locale;
  text: CoursesContent;
  searchParams: CatalogSearchParams;
};

/** The cards for the current search and page, with pagination or an empty state. */
export async function CatalogResults({ locale, text, searchParams }: Props) {
  const query = await toCatalogQuery(locale, searchParams);
  const { items, page, totalPages } = await getCourses(query);
  const listHref = localizedHref(locale, "/courses");

  function hrefFor(target: number) {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (target > 1) params.set("page", String(target));
    return params.size ? `${listHref}?${params}` : listHref;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[20px] border border-dashed border-border px-6 py-14 text-center md:py-20">
        <SearchX className="size-10 text-muted" strokeWidth={1.5} aria-hidden />
        <h2 className="text-lg font-bold md:text-xl">{text.empty.title}</h2>
        <p className="max-w-[420px] text-muted wrap-anywhere">
          {query.search
            ? text.empty.searchBody.replace("{query}", () => query.search)
            : text.empty.body}
        </p>
        {query.search && (
          <Button href={listHref} className="mt-2">
            {text.empty.action}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {query.search && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
          <p className="min-w-0 font-medium wrap-anywhere">
            {text.results.label.replace("{query}", () => query.search)}
          </p>
          <Link
            href={listHref}
            className="flex min-h-11 items-center text-[15px] font-medium text-brand-action"
          >
            {text.results.clear}
          </Link>
        </div>
      )}
      <ul className={catalogGridClass}>
        {items.map((course) => (
          <li key={course.id} className="flex min-w-0 flex-col">
            <CatalogCard course={course} locale={locale} labels={text.card} />
          </li>
        ))}
      </ul>
      <Pagination
        locale={locale}
        page={page}
        totalPages={totalPages}
        hrefFor={hrefFor}
        labels={text.pagination}
        className="pt-8 md:pt-10"
      />
    </div>
  );
}
