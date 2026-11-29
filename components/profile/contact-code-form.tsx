"use client";

import { useId, useState, type FormEvent } from "react";
import { textButtonClass } from "@/components/auth/button-class";
import { CODE_LENGTH, OtpInput } from "@/components/auth/otp-input";
import { SubmitButton } from "@/components/auth/submit-button";
import { FieldError } from "@/components/ui/field-error";
import { useCountdown } from "@/hooks/use-countdown";
import { useSubmit } from "@/hooks/use-submit";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { requestContactCode, verifyContact } from "@/services/profile";
import type { Contact } from "@/types/profile";
import type { CodeRequest } from "./use-contact-request";

type Props = {
  locale: Locale;
  request: CodeRequest;
  /** Back to the entry, to fix the phone number or email. */
  onBack: () => void;
  onVerified: (contact: Contact) => void;
  /** Message when the value was taken in the meantime. */
  taken: string;
  text: Pick<AuthContent, "otp" | "errors">;
};

/** "Enter the code" for a phone number or email on the profile. */
export function ContactCodeForm({
  locale,
  request,
  onBack,
  onVerified,
  taken,
  text,
}: Props) {
  const { identifier, display, resendAfter } = request;
  const t = text.otp;
  const errorId = useId();
  const [code, setCode] = useState("");
  const [incomplete, setIncomplete] = useState(false);
  const [resent, setResent] = useState(false);
  const check = useSubmit();
  const resend = useSubmit();
  const { left, restart } = useCountdown(resendAfter);

  const failure = check.failure ?? resend.failure;
  const error = incomplete
    ? text.errors.codeIncomplete
    : failure === "invalid_code"
      ? t.wrong
      : failure === "contact_taken"
        ? taken
        : failure && text.errors.generic;
  const time = `${formatNumber(locale, Math.floor(left / 60))}:${formatNumber(locale, left % 60, 2)}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    resend.clear();
    if (code.length < CODE_LENGTH) return setIncomplete(true);
    void check.run(async () => {
      const { contact } = await verifyContact({ identifier, code });
      onVerified(contact);
    });
  }

  function sendAgain() {
    void resend.run(async () => {
      const sent = await requestContactCode({ identifier });
      setCode("");
      setResent(true);
      check.clear();
      restart(sent.resendAfter);
    });
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <p className="leading-normal text-muted rtl:leading-[1.8]">
        {t.sentBefore}{" "}
        <bdi dir="ltr" className="font-bold break-all text-foreground">
          {display}
        </bdi>
        {t.sentAfter}
      </p>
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
          onClick={onBack}
          className={`${textButtonClass} min-h-11`}
        >
          {t.change[identifier.method]}
        </button>
      </div>
      <p role="status" className="sr-only">
        {resent ? t.resent : ""}
      </p>
      <SubmitButton pending={check.pending}>{t.submit}</SubmitButton>
    </form>
  );
}
