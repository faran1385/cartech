"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  const router = useRouter();
  const target = locales.find((l) => l !== locale) ?? locale;

  return (
    <Link
      href={switchLocalePath(pathname, target)}
      hrefLang={target}
      aria-label={label}
      onClick={(event) => {
        rememberLocale(target);
        // The query (the lesson, the page number) comes along. It is read on
        // press, so the link itself can be prerendered.
        const { search } = window.location;
        const plain = !event.ctrlKey && !event.metaKey && !event.shiftKey;
        if (!search || !plain) return;
        event.preventDefault();
        router.push(switchLocalePath(pathname, target) + search);
      }}
      className={cn(iconButtonClass, "px-3 text-[15px] font-medium")}
    >
      {target.toUpperCase()}
    </Link>
  );
}
