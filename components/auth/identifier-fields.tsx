"use client";

import type { ReactNode } from "react";
import { TextField } from "@/components/ui/text-field";
import type { IdentifierState } from "@/hooks/use-identifier";
import type { AuthContent } from "@/lib/i18n/server";
import { MethodTabs } from "./method-tabs";
import { PhoneField } from "./phone-field";

type Props = {
  state: IdentifierState;
  /** Accessible name of the Phone / Email switch. */
  tabsLabel: string;
  /** Called on any edit, so old errors can be cleared. */
  onEdit: () => void;
  error?: ReactNode;
  invalid?: boolean;
  text: Pick<AuthContent, "method" | "fields" | "countryPicker" | "countries">;
};

/** Phone / Email switch and the matching field. */
export function IdentifierFields({
  state,
  tabsLabel,
  onEdit,
  error,
  invalid,
  text,
}: Props) {
  const edit =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      onEdit();
    };

  return (
    <div className="flex flex-col gap-3">
      <MethodTabs
        label={tabsLabel}
        value={state.method}
        onChange={edit(state.setMethod)}
        text={text.method}
      />
      {state.method === "phone" ? (
        <PhoneField
          country={state.country}
          onCountryChange={edit(state.setCountry)}
          value={state.phone}
          onChange={edit(state.setPhone)}
          error={error}
          invalid={invalid}
          text={text}
        />
      ) : (
        <TextField
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
          label={text.fields.email}
          placeholder={text.fields.emailPlaceholder}
          value={state.email}
          onChange={(event) => edit(state.setEmail)(event.target.value)}
          error={error}
          invalid={invalid}
        />
      )}
    </div>
  );
}
