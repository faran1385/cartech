import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary, WatchContent } from "@/lib/i18n/server";

type Props = {
  locale: Locale;
  dict: Dictionary;
  title: string;
  courseHref: string;
  text: WatchContent["header"];
};

/** The slim header of the watch page: the way back, the course and settings. */
export function PlayerHeader({ locale, dict, title, courseHref, text }: Props) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex min-h-14 max-w-[1440px] items-center gap-1 px-2 md:min-h-[72px] md:gap-4 md:px-8">
        <Link
          href={courseHref}
          className="flex size-11 flex-none items-center justify-center gap-1 text-[15px] font-medium text-muted hover:text-foreground md:-ms-2 md:w-auto md:px-2"
        >
          <ChevronLeft
            className="size-[22px] rtl:-scale-x-100 md:size-[18px]"
            strokeWidth={1.75}
            aria-hidden
          />
          <span aria-hidden className="hidden md:inline">
            {text.back}
          </span>
          <span className="sr-only">{text.backLabel}</span>
        </Link>
        <span aria-hidden className="hidden h-7 w-px bg-border md:block" />
        <span className="min-w-0 flex-1 truncate text-base font-bold md:text-[17px] ltr:tracking-[-0.01em]">
          {title}
        </span>
        <div className="flex flex-none items-center gap-1">
          <LanguageSwitcher locale={locale} label={dict.language.label} />
          <ThemeToggle label={dict.theme.toggle} />
        </div>
      </div>
    </header>
  );
}
