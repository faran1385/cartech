import { Container } from "@/components/ui/container";
import { getCourses } from "@/lib/data/courses";
import { getDictionary, getLocale } from "@/lib/i18n/server";

// Temporary page that proves the foundation works end to end.
// Replaced by the real landing page in feat/landing-ui.
export default async function HomePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const { items } = await getCourses();

  return (
    <Container className="py-12 md:py-20">
      <h1 className="text-[28px] font-bold md:text-5xl">{dict.home.title}</h1>
      <p className="mt-4 max-w-xl text-muted">{dict.home.description}</p>

      <h2 className="mt-12 text-2xl font-bold">{dict.home.coursesTitle}</h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {items.map((course) => (
          <li
            key={course.id}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <h3 className="text-lg font-bold">{course.title}</h3>
            <p className="mt-2 text-sm text-muted">{course.shortDescription}</p>
            <p className="tabular mt-4 text-sm">
              {course.sessionsCount} {dict.home.lessons} ·{" "}
              {course.durationMinutes} {dict.home.minutes}
            </p>
          </li>
        ))}
      </ul>
    </Container>
  );
}
