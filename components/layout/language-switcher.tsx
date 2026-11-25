"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { iconButtonClass } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import { LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n/config";

type Props = {
  locale: Locale;
  label: string;
};

/** Shows the current language code (EN / FA) like the design; clicking switches to the other language. */
export function LanguageSwitcher({ locale, label }: Props) {
  const pathname = usePathname();
  const target = locales.find((l) => l !== locale) ?? locale;

  // Swap the first path segment (the locale) and keep the rest.
  const segments = pathname.split("/");
  segments[1] = target;
  const href = segments.join("/") || `/${target}`;

  return (
    <Link
      href={href}
      hrefLang={target}
      aria-label={label}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={cn(iconButtonClass, "px-3 text-[15px] font-medium")}
    >
      {locale.toUpperCase()}
    </Link>
  );
}
