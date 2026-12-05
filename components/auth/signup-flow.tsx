"use client";

import Link from "next/link";
import { useCallback, useState, type FormEvent } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { Alert } from "@/components/ui/alert";
import { useSubmit } from "@/hooks/use-submit";
import {
  checkIdentifier,
  displayOf,
  identifierOf,
} from "@/lib/auth/identifier";
import { takeReturnToBasket } from "@/lib/auth/return-path";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { signInWithGoogle, signup } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import { AuthFormContext } from "./auth-form-context";
import { createAuthFormStore, type Problems } from "./auth-form-store";
import { textButtonClass } from "./button-class";
import { FormFooter } from "./form-footer";
import { GoogleButton } from "./google-button";
import { IdentifierSection } from "./identifier-section";
import { MethodHeading } from "./method-heading";
import { OtpStep } from "./otp-step";
import { PasswordInput } from "./password-input";
import { PasswordMeter } from "./password-meter";
import { SubmitButton } from "./submit-button";
import { SuccessStep } from "./success-step";
import { TermsChoice } from "./terms-choice";

type Props = { locale: Locale; text: AuthContent };

type Step =
  | { name: "form" }
  | { name: "otp"; resendAfter: number }
  /** Google accounts have nothing left to verify. */
  | { name: "done"; verified: boolean; toBasket: boolean };

/**
 * Create account, confirm the code, done. What the fields hold lives in a
 * store (see auth-form-store.ts), so this component only re-renders when the
 * step changes or a request starts, ends or fails, not on every key or click.
 */
export function SignupFlow({ locale, text }: Props) {
  useRenderCount("Signup flow");
  const setUser = useAuthStore((state) => state.setUser);
  const [store] = useState(() => createAuthFormStore());
  const [step, setStep] = useState<Step>({ name: "form" });
  const account = useSubmit();
  const google = useSubmit();
  const clearAccount = account.clear;
  const clearGoogle = google.clear;
  const t = text.signup;
  const loginHref = localizedHref(locale, "/login");

  const exists = account.failure === "account_exists";
  const failed = google.failure ?? (exists ? null : account.failure);

  // The same function while the form is, so the fields do not re-render.
  const edited = useCallback(() => {
    store.getState().clearProblems();
    clearAccount();
    clearGoogle();
  }, [store, clearAccount, clearGoogle]);

  function finish(verified: boolean) {
    setStep({ name: "done", verified, toBasket: takeReturnToBasket() });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const form = store.getState();
    const found: Problems = {
      identifier: checkIdentifier(form) ?? undefined,
      password: !form.password
        ? "passwordRequired"
        : form.password.length < MIN_PASSWORD_LENGTH
          ? "passwordShort"
          : undefined,
      terms: form.agreed ? undefined : "terms",
    };
    if (found.identifier || found.password || found.terms) {
      return form.setProblems(found);
    }
    void account.run(async () => {
      const { resendAfter } = await signup({
        identifier: identifierOf(form),
        password: form.password,
      });
      setStep({ name: "otp", resendAfter });
    });
  }

  if (step.name === "otp") {
    const form = store.getState();
    return (
      <OtpStep
        locale={locale}
        identifier={identifierOf(form)}
        display={displayOf(form)}
        purpose="signup"
        resendAfter={step.resendAfter}
        onChange={() => setStep({ name: "form" })}
        onVerified={(response) => {
          if (response.purpose === "signup") setUser(response.user);
          finish(true);
        }}
        text={text}
      />
    );
  }

  if (step.name === "done") {
    return (
      <SuccessStep
        title={t.done.title}
        text={
          step.verified
            ? t.done.text[store.getState().method]
            : t.done.googleText
        }
        action={
          step.toBasket
            ? {
                href: localizedHref(locale, "/basket"),
                label: t.done.basketAction,
              }
            : {
                href: localizedHref(locale, "/courses"),
                label: t.done.action,
              }
        }
      />
    );
  }

  const taken = (message: string) => (
    <>
      {message}{" "}
      <Link href={loginHref} className={textButtonClass}>
        {t.existsLink}
      </Link>
    </>
  );

  return (
    <AuthFormContext value={store}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-8">
        <MethodHeading title={t.title} subtitles={t.subtitle} />

        <div className="flex flex-col gap-5">
          {failed && <Alert>{text.errors.generic}</Alert>}
          <IdentifierSection
            tabsLabel={t.tabs}
            onEdit={edited}
            taken={
              exists
                ? {
                    phone: taken(t.exists.phone),
                    email: taken(t.exists.email),
                  }
                : undefined
            }
            text={text}
          />
          <div className="flex flex-col gap-2">
            <PasswordInput
              autoComplete="new-password"
              label={text.fields.password}
              placeholder={text.fields.newPasswordPlaceholder}
              onEdit={edited}
              text={text}
            />
            <PasswordMeter text={text.strength} />
          </div>
          <TermsChoice onEdit={edited} text={text} />
        </div>

        <div className="flex flex-col gap-5">
          <SubmitButton pending={account.pending}>{t.submit}</SubmitButton>
          <GoogleButton
            label={text.google}
            pending={google.pending}
            disabled={account.pending}
            onClick={() =>
              void google.run(async () => {
                const { user } = await signInWithGoogle();
                setUser(user);
                finish(false);
              })
            }
          />
          <FormFooter
            or={text.or}
            text={t.switchText}
            link={{ href: loginHref, label: t.switchLink }}
          />
        </div>
      </form>
    </AuthFormContext>
  );
}
