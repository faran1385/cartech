"use client";

import type { ReactNode } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { TextField } from "@/components/ui/text-field";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm, useAuthFormApi } from "./auth-form-context";

type Props = {
  onEdit: () => void;
  /** Marks the field red when the message is shown elsewhere. */
  flagged?: boolean;
  /** A message of the form's own, in place of a problem with the address. */
  taken?: ReactNode;
  text: Pick<AuthContent, "fields" | "errors">;
};

/** The email field, connected. It follows the address and its error. */
export function EmailInput({ onEdit, flagged, taken, text }: Props) {
  useRenderCount("Email field");
  const store = useAuthFormApi();
  const email = useAuthForm((state) => state.email);
  const problem = useAuthForm((state) => state.problems.identifier);
  const error = taken ?? (problem && text.errors[problem]);

  return (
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
      value={email}
      onChange={(event) => {
        store.getState().set("email", event.target.value);
        onEdit();
      }}
      error={error}
      invalid={!!flagged || !!error}
    />
  );
}
