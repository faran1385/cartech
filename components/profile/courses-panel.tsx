import { SquarePlay } from "lucide-react";
import { catalogGridClass } from "@/components/courses/catalog-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCount } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { ProfileContent } from "@/lib/i18n/server";
import type { Certificate, EnrolledCourse } from "@/types/profile";
import { EnrolledCourseCard } from "./enrolled-course-card";
import { PanelHeading } from "./panel-heading";

type Props = {
  locale: Locale;
  courses: EnrolledCourse[];
  certificates: Certificate[];
  text: ProfileContent["courses"];
};

/** Bought courses with their progress. Server rendered. */
export function CoursesPanel({ locale, courses, certificates, text }: Props) {
  if (courses.length === 0) {
    return (
      <EmptyState
        icon={SquarePlay}
        title={text.empty.title}
        action={{
          href: localizedHref(locale, "/courses"),
          label: text.empty.action,
        }}
      >
        {text.empty.text}
      </EmptyState>
    );
  }

  const certified = new Set(certificates.map((item) => item.courseId));

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <PanelHeading
        title={text.title}
        count={formatCount(locale, text.count, courses.length)}
      />
      <ul className={catalogGridClass}>
        {courses.map((course) => (
          <li key={course.id} className="flex min-w-0 flex-col">
            <EnrolledCourseCard
              locale={locale}
              course={course}
              hasCertificate={certified.has(course.id)}
              text={text}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
