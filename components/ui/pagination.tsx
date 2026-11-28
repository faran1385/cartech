import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

type Props = {
  locale: string;
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  labels: {
    label: string;
    previous: string;
    next: string;
    /** Contains {page}. */
    page: string;
  };
  className?: string;
};

const itemClass =
  "tabular flex size-11 items-center justify-center rounded-md border border-transparent text-[15px] font-medium text-muted";
const linkClass = "transition-colors hover:border-border hover:text-foreground";

/** First, last and the neighbours of the current page; null marks a gap. */
function pageItems(page: number, total: number): (number | null)[] {
  const wanted = Array.from({ length: total }, (_, index) => index + 1).filter(
    (n) => total <= 5 || n === 1 || n === total || Math.abs(n - page) <= 1,
  );
  return wanted.flatMap((n, index) =>
    index > 0 && n - wanted[index - 1] > 1 ? [null, n] : [n],
  );
}

/** Numbered pagination made of links, so it works without JavaScript. */
export function Pagination({
  locale,
  page,
  totalPages,
  hrefFor,
  labels,
  className,
}: Props) {
  if (totalPages <= 1) return null;

  const arrow = (target: number, label: string, icon: ReactNode) =>
    target >= 1 && target <= totalPages ? (
      <Link
        href={hrefFor(target)}
        aria-label={label}
        className={cn(itemClass, linkClass)}
      >
        {icon}
      </Link>
    ) : (
      <span
        role="link"
        aria-label={label}
        aria-disabled="true"
        className={cn(itemClass, "opacity-40")}
      >
        {icon}
      </span>
    );

  return (
    <nav aria-label={labels.label} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1.5 md:gap-2">
        <li>
          {arrow(
            page - 1,
            labels.previous,
            <ChevronLeft
              className="size-[18px] rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden
            />,
          )}
        </li>
        {pageItems(page, totalPages).map((n, index) => (
          <li key={n ?? `gap-${index}`}>
            {n === null ? (
              <span aria-hidden className={cn(itemClass, "w-6")}>
                …
              </span>
            ) : (
              <Link
                href={hrefFor(n)}
                aria-label={labels.page.replace(
                  "{page}",
                  formatNumber(locale, n),
                )}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  itemClass,
                  n === page
                    ? "bg-brand-action font-bold text-on-brand"
                    : linkClass,
                )}
              >
                {formatNumber(locale, n)}
              </Link>
            )}
          </li>
        ))}
        <li>
          {arrow(
            page + 1,
            labels.next,
            <ChevronRight
              className="size-[18px] rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden
            />,
          )}
        </li>
      </ul>
    </nav>
  );
}
