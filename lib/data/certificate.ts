import mock from "@/mocks/profile.json";
import { locales } from "@/lib/i18n/config";
import type { CertificateResponse } from "@/types/certificate";
import { queryCourses } from "./courses";
import { queryProfile, type ProfileQuery } from "./profile";

type CertificateQuery = ProfileQuery & { id: string };

/**
 * Shared query logic. Used by BOTH the mock route handler
 * (app/api/certificates) and the certificate page. The mock certificates are
 * the ones on the mock profile; ?demo=new shows an owner with no name yet.
 */
export function queryCertificate({
  id,
  locale,
  demo,
}: CertificateQuery): CertificateResponse | null {
  const certificate = mock.active.certificates.find((item) => item.id === id);
  if (!certificate) return null;

  const { firstName, lastName } = queryProfile({ locale, demo }).profile;
  const titles = locales.map((language) => {
    const course = queryCourses({
      locale: language,
      pageSize: Number.MAX_SAFE_INTEGER,
    }).items.find((item) => item.id === certificate.courseId);
    return [language, course?.title ?? ""] as const;
  });

  return {
    certificate: {
      id: certificate.id,
      issuedAt: certificate.issuedAt,
      courseTitle: Object.fromEntries(
        titles,
      ) as CertificateResponse["certificate"]["courseTitle"],
    },
    holder: { firstName, lastName },
  };
}

/**
 * Server-side read for the certificate page. It depends on the owner's current
 * name, so it is not cached. Call it inside <Suspense>.
 */
export async function getCertificate(query: CertificateQuery) {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return queryCertificate(query);
}
