import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { ScreenWindow } from "./screen-window";

/** Where each card of the mobile deck stops, so the earlier edges stay visible. */
const stickyTops = ["top-[72px]", "top-[84px]", "top-24"];

type Props = {
  locale: Locale;
  index: number;
  /** "/ 3" in English, "از ۳" in Farsi. */
  counterTotal: string;
  title: string;
  body: string;
  windowClassName?: string;
  children: ReactNode;
};

/**
 * One of the three guided steps. Mobile: a card in a sticky deck, each sliding
 * over the one before. Desktop: a column inside the shared panel.
 */
export function StepCard({
  locale,
  index,
  counterTotal,
  title,
  body,
  windowClassName,
  children,
}: Props) {
  const number = formatNumber(locale, index + 1);

  return (
    <li
      className={cn(
        "sticky flex flex-col gap-5 overflow-hidden rounded-3xl border border-border bg-surface px-5 pt-5 shadow-deck",
        // Too short a screen to pin a whole card: let them scroll normally.
        "[@media(max-height:600px)]:static",
        "md:static md:min-w-0 md:flex-[1_1_260px] md:gap-6 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none",
        stickyTops[index],
      )}
    >
      <div className="flex min-h-28 flex-col gap-2 rtl:min-h-25 max-[379px]:rtl:min-h-32 max-[339px]:min-h-34 md:min-h-0 md:rtl:min-h-0 md:flex-row md:items-start md:gap-3.5">
        <span className="flex h-7 items-center gap-1 self-start rounded-lg border border-border bg-background px-3 text-[13px] font-medium text-muted md:hidden">
          <span className="font-bold text-foreground">{number}</span>
          {counterTotal}
        </span>
        <span
          aria-hidden
          className="hidden size-7 flex-none items-center justify-center rounded-[8px] bg-brand-action text-[14px] font-bold text-on-brand md:flex"
        >
          {number}
        </span>
        <div className="flex flex-col gap-2 md:gap-1">
          <h3 className="text-[18px] leading-[1.25] font-bold ltr:tracking-[-0.01em] rtl:leading-[1.5] md:text-[20px] md:leading-[normal] md:ltr:tracking-[-0.02em]">
            {title}
          </h3>
          <p className="text-[15px] leading-normal text-muted rtl:leading-[1.85]">
            {body}
          </p>
        </div>
      </div>
      <ScreenWindow className={windowClassName}>{children}</ScreenWindow>
    </li>
  );
}
