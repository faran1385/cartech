import type { Locale } from "@/lib/i18n/config";
import type { Profile } from "./profile";

/**
 * What the public certificate page may see. Anyone with the link can read it,
 * so it carries the holder's name and nothing else from their account.
 */
export type CertificateResponse = {
  certificate: {
    id: string;
    /** ISO date, "2026-11-12". */
    issuedAt: string;
    /** In every language: the certificate's language is picked on the page. */
    courseTitle: Record<Locale, string>;
  };
  /** Empty until the person completes their profile. */
  holder: Pick<Profile, "firstName" | "lastName">;
};

export type CertificateFormat = "pdf" | "image";

/** What the page can do with a certificate; also the values of ?action=. */
export type CertificateAction = CertificateFormat | "print";
