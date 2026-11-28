import { toCatalogQuery, type CatalogSearchParams } from "@/lib/data/catalog";
import { getCourses } from "@/lib/data/courses";
import { formatCount } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";

type Props = {
  locale: Locale;
  labels: { one: string; other: string };
  searchParams: CatalogSearchParams;
};

/** "24 courses": how many match the current search. */
export async function CatalogCount({ locale, labels, searchParams }: Props) {
  const { total } = await getCourses(
    await toCatalogQuery(locale, searchParams),
  );
  return formatCount(locale, labels, total);
}
