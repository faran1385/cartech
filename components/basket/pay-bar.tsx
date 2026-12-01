"use client";

import { Alert } from "@/components/ui/alert";
import { useBottomBar } from "@/hooks/use-bottom-bar";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { BasketContent } from "@/lib/i18n/server";
import type { BasketResponse } from "@/types/basket";
import { PayButton, type PayAction } from "./pay-button";

type Props = {
  locale: Locale;
  quote: BasketResponse;
  pay: PayAction;
  payFailed: boolean;
  text: BasketContent;
};

/** Phones only: the price and the pay button stay within thumb's reach. */
export function PayBar({ locale, quote, pay, payFailed, text }: Props) {
  const bar = useBottomBar<HTMLDivElement>();

  return (
    <div
      ref={bar}
      className="sticky bottom-0 z-20 flex flex-col gap-3 border-t border-border bg-background px-6 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden"
    >
      {payFailed && <Alert>{text.pay.failed}</Alert>}
      <div className="flex items-center gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[14px] text-muted">{text.summary.payable}</span>
          <span
            className={cn(
              "tabular text-[22px] leading-[1.2] font-bold transition-opacity",
              pay.disabled && "opacity-50",
            )}
          >
            {formatPrice(locale, quote.payable, quote.currency)}
          </span>
        </div>
        <PayButton {...pay} text={text.pay} className="flex-1" />
      </div>
    </div>
  );
}
