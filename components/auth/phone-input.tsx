"use client";

import { useCallback, type ReactNode } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import type { CountryCode } from "@/lib/auth/countries";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm, useAuthFormApi } from "./auth-form-context";
import { PhoneField } from "./phone-field";

type Props = {
  onEdit: () => void;
  /** Marks the field red when the message is shown elsewhere. */
  flagged?: boolean;
  /** A message of the form's own, in place of a problem with the number. */
  taken?: ReactNode;
  text: Pick<AuthContent, "fields" | "countryPicker" | "countries" | "errors">;
};

/** The phone field, connected. It follows the number, the country and its error. */
export function PhoneInput({ onEdit, flagged, taken, text }: Props) {
  useRenderCount("Phone field");
  const store = useAuthFormApi();
  const phone = useAuthForm((state) => state.phone);
  const country = useAuthForm((state) => state.country);
  const problem = useAuthForm((state) => state.problems.identifier);
  const error = taken ?? (problem && text.errors[problem]);

  // The same function while the form is, so the country picker can skip renders.
  const changeCountry = useCallback(
    (code: CountryCode) => {
      store.getState().set("country", code);
      onEdit();
    },
    [store, onEdit],
  );

  return (
    <PhoneField
      country={country}
      onCountryChange={changeCountry}
      value={phone}
      onChange={(value) => {
        store.getState().set("phone", value);
        onEdit();
      }}
      error={error}
      invalid={!!flagged || !!error}
      text={text}
    />
  );
}
