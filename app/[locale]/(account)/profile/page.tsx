import type { Metadata } from "next";
import { Suspense } from "react";
import { CoursesPanel } from "@/components/profile/courses-panel";
import { ProfileScreen } from "@/components/profile/profile-screen";
import { ProfileSkeleton } from "@/components/profile/profile-skeleton";
import { getProfile } from "@/lib/data/profile";
import {
  getAuthContent,
  getDictionary,
  getLocale,
  getProfileContent,
} from "@/lib/i18n/server";
import { formatDate } from "@/lib/profile/format";

export async function generateMetadata(): Promise<Metadata> {
  const text = await getProfileContent(await getLocale());
  return {
    title: text.metaTitle,
    description: text.metaDescription,
    // A private page: nothing for search engines.
    robots: { index: false, follow: false },
  };
}

type SearchParams = PageProps<"/[locale]/profile">["searchParams"];

async function ProfileContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const locale = await getLocale();
  // Per-user data: reading the request keeps it out of the prerendered shell.
  // ?demo=new shows a freshly signed-up account while the data is mocked.
  const { demo } = await searchParams;
  const [text, auth, dict, data] = await Promise.all([
    getProfileContent(locale),
    getAuthContent(locale),
    getDictionary(locale),
    getProfile({ locale, demo: typeof demo === "string" ? demo : undefined }),
  ]);

  return (
    <ProfileScreen
      // Another account starts from fresh state.
      key={data.profile.id}
      locale={locale}
      initialProfile={data.profile}
      certificates={data.certificates.map((certificate) => ({
        ...certificate,
        issuedLabel: text.certificates.issued.replace(
          "{date}",
          formatDate(locale, certificate.issuedAt),
        ),
      }))}
      courses={
        <CoursesPanel
          locale={locale}
          courses={data.courses}
          certificates={data.certificates}
          text={text.courses}
        />
      }
      theme={dict.theme}
      text={text}
      auth={auth}
    />
  );
}

export default async function ProfilePage({
  searchParams,
}: PageProps<"/[locale]/profile">) {
  const text = await getProfileContent(await getLocale());

  return (
    <Suspense fallback={<ProfileSkeleton label={text.loading} />}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
