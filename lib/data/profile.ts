import mock from "@/mocks/profile.json";
import type { ProfileResponse } from "@/types/profile";
import { queryCourses } from "./courses";

export type ProfileQuery = {
  /** Language of names and course titles. */
  locale?: string;
  /** Mock only: "new" shows a freshly signed-up account. */
  demo?: string;
};

/**
 * Shared query logic. Used by BOTH the mock route handler (app/api/profile)
 * and the profile page, so the two can never drift apart.
 */
export function queryProfile({
  locale = "en",
  demo,
}: ProfileQuery = {}): ProfileResponse {
  const account = demo === "new" ? mock.new : mock.active;
  const translations =
    "translations" in account && locale === "fa"
      ? account.translations.fa
      : undefined;
  const catalog = new Map(
    queryCourses({ locale, pageSize: Number.MAX_SAFE_INTEGER }).items.map(
      (course) => [course.id, course],
    ),
  );

  return {
    profile: { ...account.profile, ...translations },
    courses: account.enrollments.flatMap(({ courseId, watchedCount }) => {
      const course = catalog.get(courseId);
      if (!course) return [];
      const { id, slug, title, artwork, sessionsCount } = course;
      return [
        {
          id,
          slug,
          title,
          artwork,
          lessonsCount: sessionsCount,
          watchedCount,
        },
      ];
    }),
    certificates: account.certificates.map((certificate) => ({
      ...certificate,
      courseTitle: catalog.get(certificate.courseId)?.title ?? "",
    })),
  };
}

/**
 * Server-side read for the profile page. Per-user data, so it is never cached.
 * Call it inside <Suspense>, after reading request data.
 */
export async function getProfile(query: ProfileQuery = {}) {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return queryProfile(query);
}
