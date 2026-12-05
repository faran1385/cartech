"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { useSubmit } from "@/hooks/use-submit";
import { checkIdentifier, identifierOf } from "@/lib/auth/identifier";
import { takeReturnToBasket } from "@/lib/auth/return-path";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { login, signInWithGoogle } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import type { SessionResponse } from "@/types/auth";
import { AuthFormContext } from "./auth-form-context";
import { createAuthFormStore, type Problems } from "./auth-form-store";
import { AuthHeading } from "./auth-heading";
import { textButtonClass } from "./button-class";
import { FormFooter } from "./form-footer";
import { GoogleButton } from "./google-button";
import { IdentifierSection } from "./identifier-section";
import { LoginAlert } from "./login-alert";
import { PasswordInput } from "./password-input";
import { RememberChoice } from "./remember-choice";
import { SubmitButton } from "./submit-button";

type Props = { locale: Locale; text: AuthContent };

/**
 * The login form. What the fields hold lives in a store (see
 * auth-form-store.ts), so this component only re-renders when a request
 * starts, ends or fails, not on every key or click.
 */
export function LoginForm({ locale, text }: Props) {
  useRenderCount("Login form");
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [store] = useState(() => createAuthFormStore());
  const session = useSubmit();
  const google = useSubmit();
  const clearSession = session.clear;
  const clearGoogle = google.clear;
  const t = text.login;

  const wrong = session.failure === "invalid_credentials";
  const failure = session.failure ?? google.failure;

  // The same function while the form is, so the fields do not re-render.
  const edited = useCallback(() => {
    store.getState().clearProblems();
    clearSession();
    clearGoogle();
  }, [store, clearSession, clearGoogle]);

  function enter({ user }: SessionResponse) {
    setUser(user);
    const next = takeReturnToBasket() ? "/basket" : "/courses";
    router.push(localizedHref(locale, next));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const form = store.getState();
    const found: Problems = {
      identifier: checkIdentifier(form) ?? undefined,
      password: form.password ? undefined : "passwordRequired",
    };
    if (found.identifier || found.password) return form.setProblems(found);
    void session.run(async () => {
      enter(
        await login({
          identifier: identifierOf(form),
          password: form.password,
          remember: form.remember,
        }),
      );
    });
  }

  return (
    <AuthFormContext value={store}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-8">
        <AuthHeading title={t.title}>{t.subtitle}</AuthHeading>

        <div className="flex flex-col gap-5">
          {failure && (
            <LoginAlert
              wrong={wrong}
              wrongText={t.wrong}
              genericText={text.errors.generic}
            />
          )}
          <IdentifierSection
            tabsLabel={t.tabs}
            onEdit={edited}
            flagged={wrong}
            text={text}
          />
          <PasswordInput
            autoComplete="current-password"
            label={text.fields.password}
            placeholder={text.fields.passwordPlaceholder}
            onEdit={edited}
            flagged={wrong}
            text={text}
          />
          <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-4">
            <RememberChoice label={t.remember} />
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
            link={{
              href: localizedHref(locale, "/signup"),
              label: t.switchLink,
            }}
          />
        </div>
      </form>
    </AuthFormContext>
  );
}
