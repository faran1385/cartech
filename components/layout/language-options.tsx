"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  segmentedActiveClass,
  segmentedItemClass,
  segmentedTrackClass,
} from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";
import { rememberLocale, switchLocalePath } from "@/lib/i18n/switch";

type Props = {
  locale: Locale;
  label: string;
  onSelect?: () => void;
  /** Query string to keep, such as "?tab=account". */
  query?: string;
};

/** Both languages side by side, each written in its own language. */
export function LanguageOptions({
  locale,
  label,
  onSelect,
  query = "",
}: Props) {
  const pathname = usePathname();

  return (
    <div role="group" aria-label={label} className={segmentedTrackClass}>
      {locales.map((option) => (
        <Link
          key={option}
          href={`${switchLocalePath(pathname, option)}${query}`}
          hrefLang={option}
          lang={option}
          aria-current={option === locale ? "true" : undefined}
          onClick={() => {
            rememberLocale(option);
            onSelect?.();
          }}
          className={cn(
            segmentedItemClass,
            option === locale && segmentedActiveClass,
          )}
        >
          {localeNames[option]}
        </Link>
      ))}
    </div>
  );
}
