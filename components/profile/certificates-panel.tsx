import { SceneMessage } from "@/components/character/scene-message";
import { Button } from "@/components/ui/button";
import { formatCount } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { ProfileContent } from "@/lib/i18n/server";
import type { Certificate } from "@/types/profile";
import { CertificateCard } from "./certificate-card";
import { CertificatesScene } from "./empty-scenes/certificates/certificates-scene";
import { PanelHeading } from "./panel-heading";

export type CertificateItem = Certificate & {
  /** Formatted on the server, so server and browser never disagree. */
  issuedLabel: string;
};

type Props = {
  locale: Locale;
  certificates: CertificateItem[];
  /** True until the profile has a first and last name. */
  locked: boolean;
  onAddName: () => void;
  text: ProfileContent["certificates"];
};

export function CertificatesPanel({
  locale,
  certificates,
  locked,
  onAddName,
  text,
}: Props) {
  if (certificates.length === 0) {
    return (
      <SceneMessage
        scene={<CertificatesScene />}
        title={text.empty.title}
        action={
          <Button
            href={localizedHref(locale, "/courses")}
            className="h-[52px] px-6 font-bold"
          >
            {text.empty.action}
          </Button>
        }
      >
        {text.empty.text}
      </SceneMessage>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <PanelHeading
        title={text.title}
        count={formatCount(locale, text.count, certificates.length)}
      />
      {locked && (
        <div className="flex flex-col gap-4 rounded-[20px] bg-surface p-5 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="flex flex-col gap-1">
            <p className="text-[17px] font-bold">{text.locked.title}</p>
            <p className="text-muted">{text.locked.text}</p>
          </div>
          <Button onClick={onAddName} className="h-12 flex-none font-bold">
            {text.locked.action}
          </Button>
        </div>
      )}
      <ul className="flex flex-col gap-4">
        {certificates.map((certificate) => (
          <li key={certificate.id}>
            <CertificateCard
              locale={locale}
              certificate={certificate}
              locked={locked}
              text={text}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
