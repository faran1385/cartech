"use client";

import { PhoneField } from "@/components/auth/phone-field";
import { TextField } from "@/components/ui/text-field";
import type { AuthContent } from "@/lib/i18n/server";
import type { useContactRequest } from "./use-contact-request";

type Props = {
  entry: ReturnType<typeof useContactRequest>;
  auth: AuthContent;
  emailPlaceholder: string;
};

/** The phone (with country code) or email input of a contact request. */
export function ContactField({ entry, auth, emailPlaceholder }: Props) {
  const { identifier, error, edited } = entry;

  if (identifier.method === "phone") {
    return (
      <PhoneField
        country={identifier.country}
        onCountryChange={(code) => {
          identifier.setCountry(code);
          edited();
        }}
        value={identifier.phone}
        onChange={(value) => {
          identifier.setPhone(value);
          edited();
        }}
        error={error}
        text={auth}
      />
    );
  }

  return (
    <TextField
      name="email"
      type="email"
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      label={auth.fields.email}
      placeholder={emailPlaceholder}
      // Addresses read left to right; the empty field follows the page.
      dir={identifier.email ? "ltr" : undefined}
      value={identifier.email}
      onChange={(event) => {
        identifier.setEmail(event.target.value);
        edited();
      }}
      error={error}
    />
  );
}
