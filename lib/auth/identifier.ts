import type { AuthMethod, Identifier } from "@/types/auth";
import { getCountry, type CountryCode } from "./countries";
import { isEmailAddress, isPhoneNumber, toE164 } from "./validation";

export type IdentifierProblem =
  | "phoneRequired"
  | "phoneInvalid"
  | "emailRequired"
  | "emailInvalid";

/** What the "phone or email" part of an auth form holds. Both drafts are kept. */
export type IdentifierDraft = {
  method: AuthMethod;
  country: CountryCode;
  phone: string;
  email: string;
};

/** The phone number (with its country code) or the email, ready to send. */
export function identifierOf(draft: IdentifierDraft): Identifier {
  const { dial } = getCountry(draft.country);
  return {
    method: draft.method,
    value:
      draft.method === "phone" ? toE164(dial, draft.phone) : draft.email.trim(),
  };
}

/** For "we sent a code to ...". */
export function displayOf(draft: IdentifierDraft) {
  const { dial } = getCountry(draft.country);
  const { value } = identifierOf(draft);
  return draft.method === "phone"
    ? `${dial} ${value.slice(dial.length)}`
    : value;
}

/** What is wrong with the current entry, or null when it can be sent. */
export function checkIdentifier(
  draft: IdentifierDraft,
): IdentifierProblem | null {
  const { dial } = getCountry(draft.country);
  if (draft.method === "phone") {
    if (!draft.phone.trim()) return "phoneRequired";
    return isPhoneNumber(dial, draft.phone) ? null : "phoneInvalid";
  }
  const address = draft.email.trim();
  if (!address) return "emailRequired";
  return isEmailAddress(address) ? null : "emailInvalid";
}
