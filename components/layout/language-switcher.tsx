"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n/config";

type Props = {
  locale: Locale;
  label: string;
  /** Visible text: the name of the language you switch TO. */
  text: string;
};

export function LanguageSwitcher({ locale, label, text }: Props) {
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
      lang={target}
      aria-label={label}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
      }}
      className="inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface"
    >
      {text}
    </Link>
  );
}
