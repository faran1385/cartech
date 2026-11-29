"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Choice } from "@/components/ui/choice";
import { FieldError } from "@/components/ui/field-error";
import { useIdentifier, type IdentifierProblem } from "@/hooks/use-identifier";
import { useSubmit } from "@/hooks/use-submit";
import { takeReturnToBasket } from "@/lib/auth/return-path";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { signInWithGoogle, signup } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import { AuthHeading } from "./auth-heading";
import { textButtonClass } from "./button-class";
import { FormFooter } from "./form-footer";
import { GoogleButton } from "./google-button";
import { IdentifierFields } from "./identifier-fields";
import { OtpStep } from "./otp-step";
import { PasswordField } from "./password-field";
import { PasswordStrength } from "./password-strength";
import { SubmitButton } from "./submit-button";
import { SuccessStep } from "./success-step";

type Props = { locale: Locale; text: AuthContent };

type Step =
  | { name: "form" }
  | { name: "otp"; resendAfter: number }
  /** Google accounts have nothing left to verify. */
  | { name: "done"; verified: boolean; toBasket: boolean };

type Problems = {
  identifier?: IdentifierProblem;
  password?: "passwordRequired" | "passwordShort";
  terms?: boolean;
};

/** Create account, confirm the code, done. */
export function SignupFlow({ locale, text }: Props) {
  const setUser = useAuthStore((state) => state.setUser);
  const identifier = useIdentifier();
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const [step, setStep] = useState<Step>({ name: "form" });
  const account = useSubmit();
  const google = useSubmit();
  const termsErrorId = useId();
  const t = text.signup;
  const loginHref = localizedHref(locale, "/login");

  const exists = account.failure === "account_exists";
  const failed = google.failure ?? (exists ? null : account.failure);

  function edited() {
    setProblems({});
    account.clear();
    google.clear();
  }

  function finish(verified: boolean) {
    setStep({ name: "done", verified, toBasket: takeReturnToBasket() });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const found: Problems = {
      identifier: identifier.check() ?? undefined,
      password: !password
        ? "passwordRequired"
        : password.length < MIN_PASSWORD_LENGTH
          ? "passwordShort"
          : undefined,
      terms: !agreed,
    };
    if (found.identifier || found.password || found.terms) {
      return setProblems(found);
    }
    void account.run(async () => {
      const { resendAfter } = await signup({
        identifier: identifier.identifier,
        password,
      });
      setStep({ name: "otp", resendAfter });
    });
  }

  if (step.name === "otp") {
    return (
      <OtpStep
        locale={locale}
        identifier={identifier.identifier}
        display={identifier.display}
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
          step.verified ? t.done.text[identifier.method] : t.done.googleText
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

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <AuthHeading title={t.title}>{t.subtitle[identifier.method]}</AuthHeading>

      <div className="flex flex-col gap-5">
        {failed && <Alert>{text.errors.generic}</Alert>}
        <IdentifierFields
          state={identifier}
          tabsLabel={t.tabs}
          onEdit={edited}
          error={
            exists ? (
              <>
                {t.exists[identifier.method]}{" "}
                <Link href={loginHref} className={textButtonClass}>
                  {t.existsLink}
                </Link>
              </>
            ) : (
              problems.identifier && text.errors[problems.identifier]
            )
          }
          text={text}
        />
        <div className="flex flex-col gap-2">
          <PasswordField
            name="password"
            autoComplete="new-password"
            label={text.fields.password}
            placeholder={text.fields.newPasswordPlaceholder}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              edited();
            }}
            error={problems.password && text.errors[problems.password]}
            text={text.fields}
          />
          <PasswordStrength password={password} text={text.strength} />
        </div>
        <div className="flex flex-col gap-1">
          <Choice
            type="checkbox"
            name="terms"
            checked={agreed}
            onChange={(event) => {
              setAgreed(event.target.checked);
              edited();
            }}
            aria-invalid={problems.terms || undefined}
            aria-describedby={problems.terms ? termsErrorId : undefined}
            className="min-h-11 px-0 leading-[1.45] hover:bg-transparent has-checked:font-normal"
            label={
              <span>
                {t.agreeBefore}{" "}
                <Link href="#" className={textButtonClass}>
                  {t.terms}
                </Link>{" "}
                {t.and}{" "}
                <Link href="#" className={textButtonClass}>
                  {t.privacy}
                </Link>
                {t.agreeAfter}
              </span>
            }
          />
          {problems.terms && (
            <FieldError id={termsErrorId}>{text.errors.terms}</FieldError>
          )}
        </div>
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
  );
}
