"use client";

import { Menu, ShoppingBasket, User } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
} from "@/components/ui/drawer";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useMobilePanel } from "@/hooks/use-mobile-panel";
import { formatBasketLabel, type BasketLabels } from "@/lib/basket-label";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";
import { useAuthStore } from "@/stores/auth";
import { useCartStore } from "@/stores/cart";
import { LanguageOptions } from "./language-options";
import { MenuLink } from "./menu-link";
import { ThemeOptions } from "./theme-options";

type Props = {
  locale: Locale;
  labels: {
    menu: string;
    close: string;
    language: string;
    theme: { label: string; light: string; dark: string; system: string };
    basketTitle: string;
    basket: BasketLabels;
  };
  login: { href: string; label: string };
  profile: { href: string; label: string };
  basketHref: string;
  app: { href: string; label: string };
};

const sectionTitleClass = "pb-2 text-sm font-medium text-muted";

/** Hamburger button and the drawer it opens: account, basket, preferences, app link. */
export function MobileMenu({
  locale,
  labels,
  login,
  profile,
  basketHref,
  app,
}: Props) {
  const { open, show, close } = useMobilePanel("menu");
  const drawerId = useId();
  const user = useAuthStore((state) => state.user);
  const count = useCartStore((state) => state.courseIds.length);
  const account = user ? profile : login;
  const basket = formatBasketLabel(locale, labels.basket, count);

  return (
    <>
      <button
        type="button"
        aria-label={count > 0 ? `${labels.menu}. ${basket.label}` : labels.menu}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={show}
        className={cn(iconButtonClass, "text-foreground")}
      >
        <Menu className="size-[22px]" strokeWidth={1.75} aria-hidden />
        {/* The basket lives in the drawer, so flag here that it has something in it. */}
        {count > 0 && (
          <span
            aria-hidden
            className="absolute end-2 top-2.5 size-2 rounded-full bg-brand-action ring-2 ring-background"
          />
        )}
      </button>

      <Drawer
        id={drawerId}
        label={labels.menu}
        open={open}
        onClose={close}
        phone="side"
      >
        <DrawerHeader
          title={labels.menu}
          closeLabel={labels.close}
          onClose={close}
        />
        <DrawerBody>
          <nav aria-label={labels.menu} className="flex flex-col gap-1">
            <MenuLink {...account} icon={User} onClick={close} />
            <MenuLink
              href={basketHref}
              icon={ShoppingBasket}
              label={labels.basketTitle}
              ariaLabel={basket.label}
              onClick={close}
              badge={
                count > 0 && (
                  <span className="tabular h-6 min-w-6 rounded-xl bg-brand-action px-2 text-center text-[13px] leading-6 font-bold text-on-brand">
                    {basket.count}
                  </span>
                )
              }
            />
          </nav>

          <div className="mx-3 mt-3 flex flex-col gap-5 border-t border-border pt-5">
            <section>
              <h3 className={sectionTitleClass}>{labels.language}</h3>
              <LanguageOptions
                locale={locale}
                label={labels.language}
                onSelect={close}
              />
            </section>
            <section>
              <h3 className={sectionTitleClass}>{labels.theme.label}</h3>
              <ThemeOptions labels={labels.theme} />
            </section>
          </div>
        </DrawerBody>
        <DrawerFooter>
          <Button href={app.href} onClick={close} className="h-12 w-full">
            {app.label}
          </Button>
        </DrawerFooter>
      </Drawer>
    </>
  );
}
