import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";
import { AccountLink } from "./account-link";
import { BasketLink } from "./basket-link";
import { HeaderSearch } from "./header-search";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { MobileSearch } from "./mobile-search";
import { ThemeToggle } from "./theme-toggle";

type Props = { locale: Locale; dict: Dictionary };

/**
 * Header. Desktop: one row with search, preferences, basket, account and Get the app.
 * Mobile: sticky bar with logo, search and menu; everything else is in the drawer.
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
  const basketHref = localizedHref(locale, "/basket");
  const app = { href: `${localizedHref(locale)}#app`, label: nav.getApp };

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
            <BasketLink href={basketHref} locale={locale} labels={nav.basket} />
            <AccountLink login={login} profile={profile} />
            <Button
              href={app.href}
              className="ms-1 rounded-[10px] px-[18px] text-[15px] font-bold"
            >
              {app.label}
            </Button>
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
          <MobileSearch search={search} closeLabel={nav.closeSearch} />
          <MobileMenu
            locale={locale}
            login={login}
            profile={profile}
            basketHref={basketHref}
            app={app}
            labels={{
              menu: nav.menu,
              close: nav.closeMenu,
              language: dict.language.name,
              theme: dict.theme,
              basketTitle: nav.basketTitle,
              basket: nav.basket,
            }}
          />
        </div>
      </Container>
    </header>
  );
}
