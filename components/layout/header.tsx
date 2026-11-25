import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";
import { AccountLink } from "./account-link";
import { BasketLink } from "./basket-link";
import { HeaderSearch } from "./header-search";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import {
  MobileMenuToggle,
  MobilePanels,
  MobileSearchToggle,
} from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";

type Props = { locale: Locale; dict: Dictionary };

/**
 * Header: logo, course search, basket, account, Get the app.
 * Desktop: one row, not sticky. Mobile: sticky; search and menu open as panels under the bar.
 */
export function Header({ locale, dict }: Props) {
  const nav = dict.nav;
  const search = {
    action: localizedHref(locale, "/courses"),
    label: nav.search,
    placeholder: nav.searchPlaceholder,
  };
  const login = { href: localizedHref(locale, "/login"), label: nav.login };
  const profile = {
    href: localizedHref(locale, "/profile"),
    label: nav.profile,
  };
  const basket = (
    <BasketLink
      href={localizedHref(locale, "/basket")}
      locale={locale}
      labels={nav.basket}
    />
  );
  const getApp = (
    <Button
      href={`${localizedHref(locale)}#app`}
      className="rounded-[10px] px-3 text-[14px] font-medium md:px-[18px] md:text-[15px] md:font-bold"
    >
      {nav.getApp}
    </Button>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background md:static">
      <Container className="py-1.5 md:py-3">
        {/* Desktop */}
        <div className="hidden items-center gap-x-8 md:flex">
          <Logo locale={locale} name={dict.brand.name} />
          <HeaderSearch {...search} className="max-w-[520px] min-w-0 flex-1" />
          <div className="ms-auto flex items-center gap-1">
            <LanguageSwitcher locale={locale} label={dict.language.label} />
            <ThemeToggle label={dict.theme.toggle} />
            {basket}
            <AccountLink login={login} profile={profile} />
            <span className="ms-1">{getApp}</span>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex min-h-11 items-center gap-0.5 md:hidden">
          <Logo
            locale={locale}
            name={dict.brand.name}
            size="sm"
            className="me-auto"
          />
          <MobileSearchToggle label={nav.search} />
          {basket}
          {getApp}
          <MobileMenuToggle label={nav.menu} />
        </div>
      </Container>

      <MobilePanels
        locale={locale}
        search={search}
        login={login}
        profile={profile}
        labels={{ language: dict.language.label, theme: dict.theme.toggle }}
      />
    </header>
  );
}
