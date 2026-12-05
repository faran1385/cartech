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
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { requestPasswordReset } from "@/services/auth";
import { AuthFormContext } from "./auth-form-context";
import { createAuthFormStore } from "./auth-form-store";
import { textButtonClass } from "./button-class";
import { IdentifierSection } from "./identifier-section";
import { MethodHeading } from "./method-heading";
import { NewPasswordStep } from "./new-password-step";
import { OtpStep } from "./otp-step";
import { SubmitButton } from "./submit-button";
import { SuccessStep } from "./success-step";

type Props = { locale: Locale; text: AuthContent };

type Step =
  | { name: "request" }
  | { name: "otp"; resendAfter: number }
  | { name: "password"; resetToken: string }
  | { name: "done" };

/**
 * Ask for a code, confirm it, set a new password. What the field holds lives
 * in a store (see auth-form-store.ts), so typing renders only the field.
 */
export function ResetFlow({ locale, text }: Props) {
  useRenderCount("Reset flow");
  const [store] = useState(() => createAuthFormStore());
  const [step, setStep] = useState<Step>({ name: "request" });
  const request = useSubmit();
  const clearRequest = request.clear;
  const t = text.reset;
  const loginHref = localizedHref(locale, "/login");

  // The same function while the form is, so the fields do not re-render.
  const edited = useCallback(() => {
    store.getState().clearProblems();
    clearRequest();
  }, [store, clearRequest]);

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const form = store.getState();
    const found = checkIdentifier(form);
    if (found) return form.setProblems({ identifier: found });
    void request.run(async () => {
      const { resendAfter } = await requestPasswordReset({
        identifier: identifierOf(form),
        purpose: "reset",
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
        purpose="reset"
        resendAfter={step.resendAfter}
        onChange={() => setStep({ name: "request" })}
        onVerified={(response) => {
          if (response.purpose !== "reset") return;
          setStep({ name: "password", resetToken: response.resetToken });
        }}
        text={text}
      />
    );
  }

  if (step.name === "password") {
    return (
      <NewPasswordStep
        username={identifierOf(store.getState()).value}
        resetToken={step.resetToken}
        onSaved={() => setStep({ name: "done" })}
        text={text}
      />
    );
  }

  if (step.name === "done") {
    return (
      <SuccessStep
        title={t.done.title}
        text={t.done.text}
        action={{ href: loginHref, label: t.done.action }}
      />
    );
  }

  return (
    <AuthFormContext value={store}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-8">
        <MethodHeading title={t.title} subtitles={t.subtitle} />

        <div className="flex flex-col gap-5">
          {request.failure && <Alert>{text.errors.generic}</Alert>}
          <IdentifierSection tabsLabel={t.tabs} onEdit={edited} text={text} />
        </div>

        <div className="flex flex-col gap-5">
          <SubmitButton pending={request.pending}>{t.submit}</SubmitButton>
          <p className="text-center text-[15px]">
            <Link href={loginHref} className={textButtonClass}>
              {t.back}
            </Link>
          </p>
        </div>
      </form>
    </AuthFormContext>
  );
}
