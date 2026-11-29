"use client";

import { useId, type ReactNode } from "react";
import {
  fieldBoxClass,
  fieldErrorClass,
  fieldIdleClass,
  fieldInputClass,
  fieldLabelClass,
} from "@/components/ui/field";
import { FieldError } from "@/components/ui/field-error";
import type { CountryCode } from "@/lib/auth/countries";
import { cn } from "@/lib/cn";
import type { AuthContent } from "@/lib/i18n/server";
import { CountryPicker } from "./country-picker";

type Props = {
  country: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  value: string;
  onChange: (value: string) => void;
  error?: ReactNode;
  /** Marks the field red when the message is shown elsewhere. */
  invalid?: boolean;
  text: Pick<AuthContent, "fields" | "countryPicker" | "countries">;
};

/** Country code and phone number in one box. */
export function PhoneField({
  country,
  onCountryChange,
  value,
  onChange,
  error,
  invalid = !!error,
  text,
}: Props) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClass}>
        {text.fields.phone}
      </label>
      <div
        className={cn(
          "relative flex",
          fieldBoxClass,
          invalid ? fieldErrorClass : fieldIdleClass,
        )}
      >
        <CountryPicker
          value={country}
          onChange={onCountryChange}
          text={text.countryPicker}
          names={text.countries}
        />
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          dir="ltr"
          placeholder={text.fields.phonePlaceholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={error ? errorId : undefined}
          className={fieldInputClass}
        />
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
