"use client";

import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { FieldError } from "@/components/ui/field-error";
import { useSubmit } from "@/hooks/use-submit";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { resendCode, verifyCode } from "@/services/auth";
import type { Identifier, OtpPurpose, OtpVerifyResponse } from "@/types/auth";
import { AuthHeading } from "./auth-heading";
import { textButtonClass } from "./button-class";
import { CODE_LENGTH } from "./otp-input";
import { OtpCodeField, type CodeHandle } from "./otp-code-field";
import { ResendControl, type ResendHandle } from "./resend-control";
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

/**
 * "Enter the code", used by sign-up and password reset.
 *
 * The code and the countdown each live in their own part, so typing a digit
 * or a second going by does not render this component. It re-renders only
 * when a request starts, ends or fails.
 */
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
  useRenderCount("Otp step");
  const t = text.otp;
  const errorId = useId();
  const code = useRef<CodeHandle>(null);
  const resendControl = useRef<ResendHandle>(null);
  const [incomplete, setIncomplete] = useState(false);
  const [resent, setResent] = useState(false);
  const check = useSubmit();
  const resend = useSubmit();
  const clearCheck = check.clear;

  const error = incomplete
    ? text.errors.codeIncomplete
    : check.failure === "invalid_code"
      ? t.wrong
      : (check.failure ?? resend.failure) && text.errors.generic;

  // The same function while the step is; saying the same thing renders nothing.
  const typed = useCallback(() => {
    setIncomplete(false);
    clearCheck();
  }, [clearCheck]);

  function submit(event: FormEvent) {
    event.preventDefault();
    resend.clear();
    if ((code.current?.read() ?? "").length < CODE_LENGTH) {
      return setIncomplete(true);
    }
    const entered = code.current?.read() ?? "";
    void check.run(async () => {
      onVerified(await verifyCode({ identifier, purpose, code: entered }));
    });
  }

  function sendAgain() {
    void resend.run(async () => {
      const sent = await resendCode({ identifier, purpose });
      code.current?.clear();
      setResent(true);
      check.clear();
      resendControl.current?.restart(sent.resendAfter);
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
        <OtpCodeField
          ref={code}
          label={t.label}
          onChange={typed}
          invalid={incomplete || check.failure === "invalid_code"}
          describedBy={error ? errorId : undefined}
        />
        {error && <FieldError id={errorId}>{error}</FieldError>}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[15px] text-muted">
          <ResendControl
            ref={resendControl}
            locale={locale}
            initial={resendAfter}
            pending={resend.pending}
            onSend={sendAgain}
            text={t}
          />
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
