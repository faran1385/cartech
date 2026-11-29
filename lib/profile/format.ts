import { countries } from "@/lib/auth/countries";
import type { Profile } from "@/types/profile";

type Names = Pick<Profile, "firstName" | "lastName">;

export function fullName({ firstName, lastName }: Names) {
  return [firstName, lastName].filter(Boolean).join(" ");
}

/** Certificates print the name, so both parts are needed. */
export function hasFullName({ firstName, lastName }: Names) {
  return !!firstName && !!lastName;
}

export function initials({ firstName, lastName }: Names) {
  // The zero-width non-joiner keeps two Farsi letters from connecting.
  return [firstName, lastName]
    .flatMap((part) => (part ? [Array.from(part)[0]] : []))
    .join("‌")
    .toUpperCase();
}

/**
 * "+98 912 345 6789". Iranian numbers on Farsi pages use the local form with
 * Farsi digits: "۰۹۱۲ ۳۴۵ ۶۷۸۹".
 */
export function formatPhone(locale: string, e164: string) {
  // Longest dial code first, so "+971" is not read as a shorter one.
  const dial = countries
    .map((country) => country.dial)
    .sort((a, b) => b.length - a.length)
    .find((code) => e164.startsWith(code));
  if (!dial) return e164;

  const local = e164.slice(dial.length);
  const grouped =
    local.length === 10
      ? `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
      : local;

  if (locale === "fa" && dial === "+98") {
    return `0${grouped}`.replace(/\d/g, (digit) =>
      String.fromCharCode(0x06f0 + Number(digit)),
    );
  }
  return `${dial} ${grouped}`;
}

/**
 * "12 Nov 2026" in English, the Persian calendar in Farsi. Farsi month names
 * are always written out.
 */
export function formatDate(
  locale: string,
  isoDate: string,
  month: "short" | "long" = "short",
) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    day: "numeric",
    month: locale === "fa" ? "long" : month,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}
