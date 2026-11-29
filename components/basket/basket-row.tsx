import { SquarePlay, Trash2 } from "lucide-react";
import Link from "next/link";
import { CourseArtwork } from "@/components/courses/course-artwork";
import { formatDuration, formatNumber, formatPrice } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { BasketContent } from "@/lib/i18n/server";
import type { BasketItem } from "@/types/basket";

type Props = {
  locale: Locale;
  item: BasketItem;
  text: BasketContent["list"];
  onRemove: () => void;
};

/** One course in the basket: thumbnail, facts, price and its remove button. */
export function BasketRow({ locale, item, text, onRemove }: Props) {
  const href = localizedHref(locale, `/courses/${item.slug}`);
  const lessons = text.lessons.replace(
    "{count}",
    formatNumber(locale, item.sessionsCount),
  );

  return (
    <li className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 border-t border-border p-4 first:border-t-0 md:grid-cols-[112px_minmax(0,1fr)_auto] md:gap-x-5 md:px-6 md:py-5">
      {/* The title is the real link; this one is only a bigger target. */}
      <Link href={href} aria-hidden tabIndex={-1} className="self-center">
        <CourseArtwork
          name={item.artwork}
          className="aspect-auto size-16 overflow-hidden rounded-md md:h-[84px] md:w-28 md:rounded-lg"
        />
      </Link>
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-[18px] leading-[1.25] font-bold rtl:leading-[1.5]">
          <Link href={href} className="hover:text-brand-action">
            {item.title}
          </Link>
        </h2>
        <span className="text-[15px] text-muted">{item.teacher}</span>
        <span className="tabular flex items-start gap-1.5 text-[14px] text-muted">
          <SquarePlay
            className="mt-[3px] size-[15px] flex-none"
            strokeWidth={1.75}
            aria-hidden
          />
          {lessons} · {formatDuration(locale, item.durationMinutes, text)}
        </span>
      </div>
      <div className="col-start-2 flex items-center justify-between gap-3 pt-1 md:col-start-auto md:pt-0">
        <span className="tabular text-[18px] font-bold">
          {formatPrice(locale, item.price, item.currency)}
        </span>
        <button
          type="button"
          data-remove
          onClick={onRemove}
          aria-label={text.removeLabel.replace("{title}", () => item.title)}
          className="-me-2.5 inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-[10px] ps-1.5 pe-2.5 text-[15px] font-medium text-muted transition-colors hover:bg-surface hover:text-foreground md:me-0 md:p-0"
        >
          <Trash2 className="size-[19px]" strokeWidth={1.75} aria-hidden />
          <span className="md:hidden">{text.remove}</span>
        </button>
      </div>
    </li>
  );
}
