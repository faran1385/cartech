"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Choice } from "@/components/ui/choice";
import { useIdentifier, type IdentifierProblem } from "@/hooks/use-identifier";
import { useSubmit } from "@/hooks/use-submit";
import { takeReturnToBasket } from "@/lib/auth/return-path";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { login, signInWithGoogle } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import type { SessionResponse } from "@/types/auth";
import { AuthHeading } from "./auth-heading";
import { textButtonClass } from "./button-class";
import { FormFooter } from "./form-footer";
import { GoogleButton } from "./google-button";
import { IdentifierFields } from "./identifier-fields";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

type Props = { locale: Locale; text: AuthContent };
type Problems = { identifier?: IdentifierProblem; password?: boolean };

export function LoginForm({ locale, text }: Props) {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const identifier = useIdentifier();
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const session = useSubmit();
  const google = useSubmit();
  const t = text.login;

  const wrong = session.failure === "invalid_credentials";
  const failure = session.failure ?? google.failure;

  function edited() {
    setProblems({});
    session.clear();
    google.clear();
  }

  function enter({ user }: SessionResponse) {
    setUser(user);
    const next = takeReturnToBasket() ? "/basket" : "/courses";
    router.push(localizedHref(locale, next));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const found: Problems = {
      identifier: identifier.check() ?? undefined,
      password: !password,
    };
    if (found.identifier || found.password) return setProblems(found);
    void session.run(async () => {
      enter(
        await login({
          identifier: identifier.identifier,
          password,
          remember,
        }),
      );
    });
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <AuthHeading title={t.title}>{t.subtitle}</AuthHeading>

      <div className="flex flex-col gap-5">
        {failure && (
          <Alert>
            {wrong ? t.wrong[identifier.method] : text.errors.generic}
          </Alert>
        )}
        <IdentifierFields
          state={identifier}
          tabsLabel={t.tabs}
          onEdit={edited}
          error={problems.identifier && text.errors[problems.identifier]}
          invalid={wrong || !!problems.identifier}
          text={text}
        />
        <PasswordField
          name="password"
          autoComplete="current-password"
          label={text.fields.password}
          placeholder={text.fields.passwordPlaceholder}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            edited();
          }}
          error={problems.password && text.errors.passwordRequired}
          invalid={wrong || !!problems.password}
          text={text.fields}
        />
        <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-4">
          <Choice
            type="checkbox"
            name="remember"
            label={t.remember}
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="min-h-11 px-0 hover:bg-transparent has-checked:font-normal"
          />
          <Link
            href={localizedHref(locale, "/reset-password")}
            className={`${textButtonClass} flex min-h-11 items-center text-[15px]`}
          >
            {t.forgot}
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <SubmitButton pending={session.pending}>{t.submit}</SubmitButton>
        <GoogleButton
          label={text.google}
          pending={google.pending}
          disabled={session.pending}
          onClick={() =>
            void google.run(async () => enter(await signInWithGoogle()))
          }
        />
        <FormFooter
          or={text.or}
          text={t.switchText}
          link={{ href: localizedHref(locale, "/signup"), label: t.switchLink }}
        />
      </div>
    </form>
  );
}
