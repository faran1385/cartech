import { Lock, SearchX } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CertificateSkeleton } from "@/components/certificate/certificate-skeleton";
import { CertificateViewer } from "@/components/certificate/certificate-viewer";
import { EmptyState } from "@/components/ui/empty-state";
import { getCertificate } from "@/lib/data/certificate";
import { localizedHref, locales, type Locale } from "@/lib/i18n/config";
import { getCertificateContent, getLocale } from "@/lib/i18n/server";
import { formatDate, fullName, hasFullName } from "@/lib/profile/format";
import type { CertificateResponse } from "@/types/certificate";

export async function generateMetadata(): Promise<Metadata> {
  const text = await getCertificateContent(await getLocale());
  return {
    title: text.metaTitle,
    // It carries a person's name: reachable by its link, not by searching.
    robots: { index: false, follow: false },
  };
}

type Props = PageProps<"/[locale]/certificate/[id]">;

/** What goes on the sheet, in each language it can be shown in. */
async function getSheets({ certificate, holder }: CertificateResponse) {
  const sheets = await Promise.all(
    locales.map(async (language) => {
      const { sheet } = await getCertificateContent(language);
      return [
        language,
        {
          ...sheet,
          // Printed as the profile has it, whichever the language.
          name: fullName(holder),
          course: certificate.courseTitle[language],
          date: formatDate(language, certificate.issuedAt, "long"),
        },
      ] as const;
    }),
  );
  return Object.fromEntries(sheets) as Record<
    Locale,
    (typeof sheets)[number][1]
  >;
}

async function Certificate({ params, searchParams }: Props) {
  const locale = await getLocale();
  // ?demo=new shows an owner with no name yet while the data is mocked.
  const [{ id }, { demo }] = await Promise.all([params, searchParams]);
  const preview = typeof demo === "string" ? demo : undefined;
  const [text, data] = await Promise.all([
    getCertificateContent(locale),
    getCertificate({ id, locale, demo: preview }),
  ]);

  if (!data) {
    return (
      <EmptyState icon={SearchX} title={text.notFound.title} titleAs="h1">
        {text.notFound.body}
      </EmptyState>
    );
  }

  if (!hasFullName(data.holder)) {
    const demoQuery = preview ? `&demo=${encodeURIComponent(preview)}` : "";
    return (
      <EmptyState
        icon={Lock}
        title={text.locked.title}
        titleAs="h1"
        action={{
          href: localizedHref(locale, `/profile?tab=account${demoQuery}`),
          label: text.locked.action,
        }}
      >
        {text.locked.body}
      </EmptyState>
    );
  }

  return (
    <CertificateViewer
      // Another certificate starts from fresh state.
      key={data.certificate.id}
      locale={locale}
      sheets={await getSheets(data)}
      fileName={`certificate-${data.certificate.id}`}
      text={{
        title: text.title,
        language: text.language,
        downloadPdf: text.downloadPdf,
        downloadImage: text.downloadImage,
        print: text.print,
        exportError: text.exportError,
      }}
    />
  );
}

export default async function CertificatePage(props: Props) {
  const text = await getCertificateContent(await getLocale());

  return (
    <Suspense fallback={<CertificateSkeleton label={text.loading} />}>
      <Certificate {...props} />
    </Suspense>
  );
}
