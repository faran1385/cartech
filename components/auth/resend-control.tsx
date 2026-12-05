"use client";

import { useImperativeHandle, type Ref } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { useCountdown } from "@/hooks/use-countdown";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent } from "@/lib/i18n/server";
import { textButtonClass } from "./button-class";

export type ResendHandle = {
  /** Starts the wait again, after a new code was sent. */
  restart: (seconds: number) => void;
};

type Props = {
  ref?: Ref<ResendHandle>;
  locale: Locale;
  /** Seconds to wait before the first "send again". */
  initial: number;
  pending: boolean;
  onSend: () => void;
  text: AuthContent["otp"];
};

/**
 * "Send again in 0:42", then the button. The countdown ticks here, so the
 * seconds going by render this and nothing else on the page.
 */
export function ResendControl({
  ref,
  locale,
  initial,
  pending,
  onSend,
  text,
}: Props) {
  useRenderCount("Resend timer");
  const { left, restart } = useCountdown(initial);

  useImperativeHandle(ref, () => ({ restart }), [restart]);

  if (left > 0) {
    const time = `${formatNumber(locale, Math.floor(left / 60))}:${formatNumber(locale, left % 60, 2)}`;
    return (
      <span className="tabular flex min-h-11 items-center">
        {text.resendIn.replace("{time}", time)}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={onSend}
      className={`${textButtonClass} min-h-11 disabled:opacity-50`}
    >
      {text.resend}
    </button>
  );
}
