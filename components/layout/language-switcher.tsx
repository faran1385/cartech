"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { iconButtonClass } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import { locales, type Locale } from "@/lib/i18n/config";
import { rememberLocale, switchLocalePath } from "@/lib/i18n/switch";

type Props = {
  locale: Locale;
  label: string;
};

/** Shows the code of the language a click switches to: FA on English pages, EN on Farsi ones. */
export function LanguageSwitcher({ locale, label }: Props) {
  const pathname = usePathname();
  const target = locales.find((l) => l !== locale) ?? locale;

  return (
    <Link
      href={switchLocalePath(pathname, target)}
      hrefLang={target}
      aria-label={label}
      onClick={() => rememberLocale(target)}
      className={cn(iconButtonClass, "px-3 text-[15px] font-medium")}
    >
      {target.toUpperCase()}
    </Link>
  );
}
