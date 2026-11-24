import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";

type Props = { locale: Locale; dict: Dictionary };

const navLinkClass =
  "flex min-h-11 items-center text-[15px] font-medium text-muted transition-colors hover:text-foreground";

/**
 * Header from the v3 design.
 * Desktop: logo, nav (anchors on the landing page), EN, theme, Log in, Get the app. Not sticky.
 * Mobile: sticky, logo, Get the app, hamburger menu.
 */
export function Header({ locale, dict }: Props) {
  const home = localizedHref(locale);
  const links = [
    { href: `${home}#app`, label: dict.nav.app },
    { href: `${home}#courses`, label: dict.nav.courses },
    { href: `${home}#company`, label: dict.nav.company },
    { href: `${home}#faq`, label: dict.nav.faq },
  ];
  const login = { href: localizedHref(locale, "/login"), label: dict.nav.login };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background md:static">
      <Container className="py-1.5 md:py-3">
        {/* Desktop */}
        <div className="hidden items-center gap-x-10 md:flex">
          <Logo locale={locale} name={dict.brand.name} />
          <nav aria-label={dict.nav.label} className="flex flex-1 items-center gap-x-7">
            {links.map((link) => (
              <Link key={link.label} href={link.href} className={navLinkClass}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <LanguageSwitcher locale={locale} label={dict.language.label} />
            <ThemeToggle label={dict.theme.toggle} />
            <Link
              href={login.href}
              className="flex h-11 items-center px-3.5 text-[15px] font-medium text-muted transition-colors hover:text-foreground"
            >
              {login.label}
            </Link>
            <Button
              href={`${home}#app`}
              className="ms-1 rounded-[10px] px-[18px] text-[15px] font-bold"
            >
              {dict.nav.getApp}
            </Button>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex min-h-11 items-center gap-2 md:hidden">
          <Logo locale={locale} name={dict.brand.name} size="sm" className="me-auto" />
          <Button
            href={`${home}#app`}
            className="rounded-[10px] px-4 text-[15px] font-medium"
          >
            {dict.nav.getApp}
          </Button>
          <MobileMenu
            locale={locale}
            links={links}
            login={login}
            labels={{
              menu: dict.nav.menu,
              nav: dict.nav.label,
              language: dict.language.label,
              theme: dict.theme.toggle,
            }}
          />
        </div>
      </Container>
    </header>
  );
}
