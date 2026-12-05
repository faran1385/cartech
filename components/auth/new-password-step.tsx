"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { Alert } from "@/components/ui/alert";
import { useSubmit } from "@/hooks/use-submit";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import type { AuthContent } from "@/lib/i18n/server";
import { resetPassword } from "@/services/auth";
import { AuthFormContext } from "./auth-form-context";
import { createAuthFormStore } from "./auth-form-store";
import { AuthHeading } from "./auth-heading";
import { PasswordInput } from "./password-input";
import { PasswordMeter } from "./password-meter";
import { SubmitButton } from "./submit-button";

type Props = {
  /** The account's phone or email, so password managers file the password. */
  username: string;
  resetToken: string;
  onSaved: () => void;
  text: Pick<AuthContent, "reset" | "fields" | "strength" | "errors">;
};

export function NewPasswordStep({
  username,
  resetToken,
  onSaved,
  text,
}: Props) {
  useRenderCount("New password step");
  const [store] = useState(() => createAuthFormStore());
  const save = useSubmit();
  const clearSave = save.clear;

  // The same function while the step is, so the field does not re-render.
  const edited = useCallback(() => {
    store.getState().clearProblems();
    clearSave();
  }, [store, clearSave]);

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const form = store.getState();
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return form.setProblems({
        password: form.password ? "passwordShort" : "passwordRequired",
      });
    }
    void save.run(async () => {
      await resetPassword({ resetToken, password: form.password });
      onSaved();
    });
  }

  return (
    <AuthFormContext value={store}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-8">
        <AuthHeading title={text.reset.newTitle} focus>
          {text.reset.newSubtitle}
        </AuthHeading>

        <div className="flex flex-col gap-2">
          {save.failure && <Alert>{text.errors.generic}</Alert>}
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={username}
            readOnly
            hidden
          />
          <PasswordInput
            autoComplete="new-password"
            label={text.fields.newPassword}
            placeholder={text.fields.newPasswordPlaceholder}
            onEdit={edited}
            text={text}
          />
          <PasswordMeter text={text.strength} />
        </div>

        <SubmitButton pending={save.pending}>{text.reset.save}</SubmitButton>
      </form>
    </AuthFormContext>
  );
}
