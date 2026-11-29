import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { BasketContent } from "@/lib/i18n/server";
import type { BasketResponse } from "@/types/basket";

type Props = {
  locale: Locale;
  quote: BasketResponse;
  stale: boolean;
  text: BasketContent["summary"];
};

const lineClass = "flex justify-between gap-4 text-base";

/** Total, discount and what is left to pay. Dimmed while being worked out. */
export function PriceTotals({ locale, quote, stale, text }: Props) {
  const price = (value: number) => formatPrice(locale, value, quote.currency);

  return (
    <dl
      aria-live="polite"
      aria-busy={stale}
      className={cn(
        "tabular flex flex-col gap-3 border-t border-border pt-6 transition-opacity",
        stale && "opacity-50",
      )}
    >
      <div className={lineClass}>
        <dt className="text-muted">{text.total}</dt>
        <dd className="font-medium">{price(quote.total)}</dd>
      </div>
      <div className={lineClass}>
        <dt className="text-muted">{text.discount}</dt>
        <dd className="font-medium">
          {quote.discount > 0
            ? text.discountValue.replace("{amount}", () =>
                price(quote.discount),
              )
            : "—"}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
        <dt className="text-base font-bold">{text.payable}</dt>
        <dd className="text-[32px] leading-none font-bold ltr:tracking-[-0.03em] rtl:leading-[1.3]">
          {price(quote.payable)}
        </dd>
      </div>
    </dl>
  );
}
