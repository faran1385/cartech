"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm, useAuthFormApi } from "./auth-form-context";
import { PasswordField } from "./password-field";

type Props = {
  label: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  onEdit: () => void;
  /** Marks the field red when the message is shown elsewhere. */
  flagged?: boolean;
  text: Pick<AuthContent, "fields" | "errors">;
};

/** The password field, connected. It follows the password and its error. */
export function PasswordInput({
  label,
  placeholder,
  autoComplete,
  onEdit,
  flagged,
  text,
}: Props) {
  useRenderCount("Password field");
  const store = useAuthFormApi();
  const password = useAuthForm((state) => state.password);
  const problem = useAuthForm((state) => state.problems.password);
  const error = problem && text.errors[problem];

  return (
    <PasswordField
      name="password"
      autoComplete={autoComplete}
      label={label}
      placeholder={placeholder}
      value={password}
      onChange={(event) => {
        store.getState().set("password", event.target.value);
        onEdit();
      }}
      error={error}
      invalid={!!flagged || !!error}
      text={text.fields}
    />
  );
}
