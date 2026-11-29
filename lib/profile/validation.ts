import { toLatinDigits } from "@/lib/auth/validation";

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function isAvatarFile(file: { type: string; size: number }) {
  return AVATAR_TYPES.includes(file.type) && file.size <= MAX_AVATAR_BYTES;
}

/** Trimmed, with Persian digits turned into 0-9. */
export function cleanPostalCode(text: string) {
  return toLatinDigits(text).trim();
}

/** Loose on purpose: postal codes differ between countries. Empty is allowed. */
export function isPostalCode(text: string) {
  return text === "" || /^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/.test(text);
}
