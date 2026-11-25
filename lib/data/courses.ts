import { cacheLife } from "next/cache";
import courses from "@/mocks/courses.json";
import type { Course, CoursesQuery, CoursesResponse } from "@/types/course";

/** The mock file keeps translations beside each course; responses are flat. */
type MockCourse = Course & {
  translations?: Record<
    string,
    Partial<Pick<Course, "title" | "shortDescription" | "teacher">>
  >;
};

/**
 * Shared query logic. Used by BOTH the mock route handler (app/api/courses)
 * and server components, so the two can never drift apart.
 * When the real backend exists, only this file's data source changes.
 */
export function queryCourses({
  locale = "en",
  search = "",
  page = 1,
  pageSize = 9,
}: CoursesQuery = {}): CoursesResponse {
  const term = search.trim().toLowerCase();
  const localized = (courses as MockCourse[]).map(
    ({ translations, ...course }): Course => ({
      ...course,
      ...translations?.[locale],
    }),
  );
  const filtered = localized.filter(
    (c) =>
      !term ||
      c.title.toLowerCase().includes(term) ||
      c.shortDescription.toLowerCase().includes(term),
  );

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    page: safePage,
    pageSize,
    total,
    totalPages,
  };
}

/** Cached server-side read for static pages (landing, course list). */
export async function getCourses(query: CoursesQuery = {}) {
  "use cache";
  cacheLife("hours");
  return queryCourses(query);
}
