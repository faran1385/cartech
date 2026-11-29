import { Award, Lock } from "lucide-react";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { ProfileContent } from "@/lib/i18n/server";
import { CertificateActions } from "./certificate-actions";
import type { CertificateItem } from "./certificates-panel";

type Props = {
  locale: Locale;
  certificate: CertificateItem;
  locked: boolean;
  text: ProfileContent["certificates"];
};

export function CertificateCard({ locale, certificate, locked, text }: Props) {
  const Icon = locked ? Lock : Award;

  return (
    <article className="flex flex-col gap-5 rounded-[20px] border border-border p-5 md:flex-row md:flex-wrap md:items-center md:gap-x-6 md:rounded-3xl md:p-6">
      <div className="flex min-w-0 flex-1 items-center gap-4 md:basis-[360px] md:gap-6">
        <span className="flex h-14 w-[72px] flex-none items-center justify-center rounded-md border border-border bg-surface text-brand-action md:h-20 md:w-28">
          <Icon className="size-7 md:size-9" strokeWidth={1.5} aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-1 md:gap-1.5">
          <h3 className="text-[18px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5] md:text-xl">
            {certificate.courseTitle}
          </h3>
          <span className="tabular text-[14px] text-muted md:text-[15px]">
            {certificate.issuedLabel}
          </span>
        </div>
      </div>
      {!locked && (
        <CertificateActions
          href={localizedHref(locale, `/certificate/${certificate.id}`)}
          text={text}
        />
      )}
    </article>
  );
}
