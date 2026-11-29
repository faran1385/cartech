"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { useSubmit } from "@/hooks/use-submit";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import type { AuthContent } from "@/lib/i18n/server";
import { resetPassword } from "@/services/auth";
import { AuthHeading } from "./auth-heading";
import { PasswordField } from "./password-field";
import { PasswordStrength } from "./password-strength";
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
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<
    "passwordRequired" | "passwordShort" | null
  >(null);
  const save = useSubmit();

  function submit(event: FormEvent) {
    event.preventDefault();
    save.clear();
    if (password.length < MIN_PASSWORD_LENGTH) {
      return setProblem(password ? "passwordShort" : "passwordRequired");
    }
    void save.run(async () => {
      await resetPassword({ resetToken, password });
      onSaved();
    });
  }

  return (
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
        <PasswordField
          name="password"
          autoComplete="new-password"
          label={text.fields.newPassword}
          placeholder={text.fields.newPasswordPlaceholder}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setProblem(null);
            save.clear();
          }}
          error={problem && text.errors[problem]}
          text={text.fields}
        />
        <PasswordStrength password={password} text={text.strength} />
      </div>

      <SubmitButton pending={save.pending}>{text.reset.save}</SubmitButton>
    </form>
  );
}
