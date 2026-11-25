import {
  CourseCard,
  type CourseCardLabels,
} from "@/components/courses/course-card";
import { getCourses } from "@/lib/data/courses";
import type { Locale } from "@/lib/i18n/config";

const listClass = "flex flex-col gap-4 md:flex-row md:flex-wrap md:gap-6";
/** The first card is a little wider than the other two on desktop. */
const itemClass =
  "flex flex-col md:min-w-0 md:flex-[1_1_280px] md:first:flex-[1.3_1_340px]";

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
        <li key={course.id} className={itemClass}>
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
