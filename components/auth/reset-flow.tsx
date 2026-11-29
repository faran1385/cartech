"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { useIdentifier, type IdentifierProblem } from "@/hooks/use-identifier";
import { useSubmit } from "@/hooks/use-submit";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { requestPasswordReset } from "@/services/auth";
import { AuthHeading } from "./auth-heading";
import { textButtonClass } from "./button-class";
import { IdentifierFields } from "./identifier-fields";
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

/** Ask for a code, confirm it, set a new password. */
export function ResetFlow({ locale, text }: Props) {
  const identifier = useIdentifier();
  const [problem, setProblem] = useState<IdentifierProblem | null>(null);
  const [step, setStep] = useState<Step>({ name: "request" });
  const request = useSubmit();
  const t = text.reset;
  const loginHref = localizedHref(locale, "/login");

  function edited() {
    setProblem(null);
    request.clear();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const found = identifier.check();
    if (found) return setProblem(found);
    void request.run(async () => {
      const { resendAfter } = await requestPasswordReset({
        identifier: identifier.identifier,
        purpose: "reset",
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
        username={identifier.identifier.value}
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
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <AuthHeading title={t.title}>{t.subtitle[identifier.method]}</AuthHeading>

      <div className="flex flex-col gap-5">
        {request.failure && <Alert>{text.errors.generic}</Alert>}
        <IdentifierFields
          state={identifier}
          tabsLabel={t.tabs}
          onEdit={edited}
          error={problem && text.errors[problem]}
          text={text}
        />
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
  );
}
