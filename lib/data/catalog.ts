import type { CoursesQuery } from "@/types/course";

/** Three full rows of three on desktop. */
export const CATALOG_PAGE_SIZE = 9;

export type CatalogSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

/** Turns the URL (?search=...&page=2) into a course query. */
export async function toCatalogQuery(
  locale: string,
  searchParams: CatalogSearchParams,
) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const page = Math.floor(Number(first(params.page)));

  return {
    locale,
    search: first(params.search)?.trim() ?? "",
    page: page > 1 ? page : 1,
    pageSize: CATALOG_PAGE_SIZE,
  } satisfies CoursesQuery;
}
