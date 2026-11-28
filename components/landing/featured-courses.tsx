import {
  CourseCard,
  type CourseCardLabels,
} from "@/components/courses/course-card";
import { getCourses } from "@/lib/data/courses";
import type { Locale } from "@/lib/i18n/config";

/**
 * Equal cards: one column on phones, two from 560px, three from 1024px.
 * auto-rows-fr gives every row the height of the tallest card.
 */
const listClass =
  "grid auto-rows-fr grid-cols-1 gap-4 min-[560px]:grid-cols-4 md:gap-6 lg:grid-cols-3";
/** In two columns a card left alone on the last row sits in the middle. */
const itemClass =
  "flex min-w-0 flex-col min-[560px]:col-span-2 min-[560px]:max-lg:[&:last-child:nth-child(odd)]:col-start-2 lg:col-span-1";

type Props = {
  locale: Locale;
  labels: CourseCardLabels & { empty: string };
};

/** Three courses from the data layer. */
export async function FeaturedCourses({ locale, labels }: Props) {
  const { items } = await getCourses({ locale, pageSize: 3 });

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-muted">
        {labels.empty}
      </p>
    );
  }

  return (
    <ul className={listClass}>
      {items.map((course) => (
        <li key={course.id} data-reveal className={itemClass}>
          <CourseCard
            course={course}
            locale={locale}
            labels={labels}
            className="flex-1"
          />
        </li>
      ))}
    </ul>
  );
}
