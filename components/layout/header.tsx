import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

type Props = { locale: Locale; dict: Dictionary };

// Base header. The mobile menu and the basket icon are added with the
// landing page and basket work.
export function Header({ locale, dict }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href={localizedHref(locale)}
          className="text-lg font-bold tracking-tight"
        >
          {dict.meta.title}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <Link
            href={localizedHref(locale, "/courses")}
            className="inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            {dict.nav.courses}
          </Link>
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitcher
            locale={locale}
            label={dict.language.label}
            text={dict.language.switchTo}
          />
          <ThemeToggle label={dict.theme.toggle} />
          <Button
            href={localizedHref(locale, "/login")}
            size="sm"
            className="ms-2"
          >
            {dict.nav.login}
          </Button>
        </div>
      </Container>
    </header>
  );
}
