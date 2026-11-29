"use client";

import { useId, useState, type FormEvent } from "react";
import { FieldError } from "@/components/ui/field-error";
import { useCountdown } from "@/hooks/use-countdown";
import { useSubmit } from "@/hooks/use-submit";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { resendCode, verifyCode } from "@/services/auth";
import type { Identifier, OtpPurpose, OtpVerifyResponse } from "@/types/auth";
import { AuthHeading } from "./auth-heading";
import { textButtonClass } from "./button-class";
import { CODE_LENGTH, OtpInput } from "./otp-input";
import { SubmitButton } from "./submit-button";

type Props = {
  locale: Locale;
  identifier: Identifier;
  /** The identifier as the person typed it, for the message. */
  display: string;
  purpose: OtpPurpose;
  resendAfter: number;
  /** Back to the form, to fix the phone number or email. */
  onChange: () => void;
  onVerified: (response: OtpVerifyResponse) => void;
  text: Pick<AuthContent, "otp" | "errors">;
};

/** "Enter the code", used by sign-up and password reset. */
export function OtpStep({
  locale,
  identifier,
  display,
  purpose,
  resendAfter,
  onChange,
  onVerified,
  text,
}: Props) {
  const t = text.otp;
  const errorId = useId();
  const [code, setCode] = useState("");
  const [incomplete, setIncomplete] = useState(false);
  const [resent, setResent] = useState(false);
  const check = useSubmit();
  const resend = useSubmit();
  const { left, restart } = useCountdown(resendAfter);

  const error = incomplete
    ? text.errors.codeIncomplete
    : check.failure === "invalid_code"
      ? t.wrong
      : (check.failure ?? resend.failure) && text.errors.generic;
  const time = `${formatNumber(locale, Math.floor(left / 60))}:${formatNumber(locale, left % 60, 2)}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    resend.clear();
    if (code.length < CODE_LENGTH) return setIncomplete(true);
    void check.run(async () => {
      onVerified(await verifyCode({ identifier, purpose, code }));
    });
  }

  function sendAgain() {
    void resend.run(async () => {
      const sent = await resendCode({ identifier, purpose });
      setCode("");
      setResent(true);
      check.clear();
      restart(sent.resendAfter);
    });
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <AuthHeading title={t.title}>
        {t.sentBefore}{" "}
        <bdi dir="ltr" className="font-bold break-all text-foreground">
          {display}
        </bdi>
        {t.sentAfter}
      </AuthHeading>

      <div className="flex flex-col gap-4">
        <OtpInput
          label={t.label}
          value={code}
          onChange={(next) => {
            setCode(next);
            setIncomplete(false);
            check.clear();
          }}
          invalid={incomplete || check.failure === "invalid_code"}
          describedBy={error ? errorId : undefined}
        />
        {error && <FieldError id={errorId}>{error}</FieldError>}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[15px] text-muted">
          {left > 0 ? (
            <span className="tabular flex min-h-11 items-center">
              {t.resendIn.replace("{time}", time)}
            </span>
          ) : (
            <button
              type="button"
              disabled={resend.pending}
              onClick={sendAgain}
              className={`${textButtonClass} min-h-11 disabled:opacity-50`}
            >
              {t.resend}
            </button>
          )}
          <button
            type="button"
            onClick={onChange}
            className={`${textButtonClass} min-h-11`}
          >
            {t.change[identifier.method]}
          </button>
        </div>
        <p role="status" className="sr-only">
          {resent ? t.resent : ""}
        </p>
      </div>

      <SubmitButton pending={check.pending}>{t.submit}</SubmitButton>
    </form>
  );
}
