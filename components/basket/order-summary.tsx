import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import type { BasketContent } from "@/lib/i18n/server";
import { PayButton, type PayAction } from "./pay-button";

type Props = {
  /** The discount code field. */
  coupon: ReactNode;
  totals: ReactNode;
  pay: PayAction;
  payFailed: boolean;
  text: BasketContent;
};

/**
 * The card beside the list. On a phone its pay button gives way to the bar
 * fixed to the bottom of the screen (<PayBar />).
 */
export function OrderSummary({ coupon, totals, pay, payFailed, text }: Props) {
  return (
    <aside aria-label={text.summary.title}>
      <div className="flex flex-col gap-6 rounded-[20px] border border-border p-5 md:rounded-3xl md:p-7">
        <h2 className="text-[18px] font-bold">{text.summary.title}</h2>
        {coupon}
        {totals}
        <div className="hidden flex-col gap-4 md:flex">
          {payFailed && <Alert>{text.pay.failed}</Alert>}
          <PayButton
            {...pay}
            text={text.pay}
            className="min-h-14 text-[17px]"
          />
          <p className="text-[15px] leading-[1.5] text-muted rtl:leading-[1.8]">
            {pay.loginHref ? text.pay.visitorNote : text.pay.memberNote}
          </p>
        </div>
      </div>
    </aside>
  );
}
