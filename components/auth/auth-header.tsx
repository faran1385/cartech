import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";

/** The quiet header of the auth pages: brand, language and theme. */
export function AuthHeader({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <header className="flex items-center gap-1 border-b border-border px-6 py-1.5 md:px-8 md:py-3">
      <Logo locale={locale} name={dict.brand.name} className="me-auto" />
      <LanguageSwitcher locale={locale} label={dict.language.label} />
      <ThemeToggle label={dict.theme.toggle} />
    </header>
  );
}
