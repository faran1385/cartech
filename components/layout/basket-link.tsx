"use client";

import { ShoppingBasket } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useCartStore } from "@/stores/cart";

type Props = {
  href: string;
  locale: string;
  labels: { empty: string; one: string; other: string };
};

/** Basket icon with a count badge. Visible to everyone, logged in or not. */
export function BasketLink({ href, locale, labels }: Props) {
  const count = useCartStore((state) => state.courseIds.length);
  const active = usePathname() === href;

  // Locale digits: 3 in English, ۳ in Farsi.
  const text = new Intl.NumberFormat(locale).format(count);
  const template =
    count === 0 ? labels.empty : count === 1 ? labels.one : labels.other;
  const label = template.replace("{count}", text);

  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(iconButtonClass, active && "text-brand-action")}
    >
      <ShoppingBasket className="size-[22px]" strokeWidth={1.75} aria-hidden />
      {count > 0 && (
        <span
          aria-hidden
          className="tabular absolute end-px top-[3px] h-[18px] min-w-[18px] rounded-[9px] bg-brand-action px-[5px] text-center text-[11px] leading-[18px] font-bold text-on-brand"
        >
          {text}
        </span>
      )}
    </Link>
  );
}
