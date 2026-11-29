/** Persian (۰-۹) and Arabic (٠-٩) digits become 0-9, so any keyboard works. */
export function toLatinDigits(text: string) {
  return text.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
  });
}

export function onlyDigits(text: string) {
  return toLatinDigits(text).replace(/\D/g, "");
}

/** Dial code plus the local number, without its leading zero: "+989123456789". */
export function toE164(dial: string, local: string) {
  return `${dial}${onlyDigits(local).replace(/^0+/, "")}`;
}

/** Loose on purpose: the code sent to the phone is the real check. */
export function isPhoneNumber(dial: string, local: string) {
  if (/[^\d\s()-]/.test(toLatinDigits(local).trim())) return false;
  const full = toE164(dial, local);
  // Iranian mobile numbers are 10 digits and start with 9.
  if (dial === "+98") return /^\+989\d{9}$/.test(full);
  // E.164 allows 15 digits; anything under 6 local digits is a typo.
  return full.length - dial.length >= 6 && full.length <= 16;
}

export function isEmailAddress(text: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
}

export const MIN_PASSWORD_LENGTH = 8;

export type PasswordRule = "length" | "number" | "case" | "symbol";

export const passwordRules: readonly PasswordRule[] = [
  "length",
  "number",
  "case",
  "symbol",
];

/**
 * Which rules a password meets, and a score from 0 (empty) to 4. A password
 * that is too short never scores above 1. Only the length is required.
 */
export function checkPassword(password: string) {
  const text = toLatinDigits(password);
  const met: Record<PasswordRule, boolean> = {
    length: password.length >= MIN_PASSWORD_LENGTH,
    number: /\d/.test(text),
    case: /[a-z]/.test(text) && /[A-Z]/.test(text),
    symbol: /[^\p{L}\p{N}\s]/u.test(text),
  };
  let score = passwordRules.filter((rule) => met[rule]).length;
  if (!met.length) score = 1;
  if (!password) score = 0;
  return { met, score };
}
