"use client";

import { Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { iconButtonClass } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";
import { useUiStore, type MobilePanel } from "@/stores/ui";
import { AccountLink } from "./account-link";
import { HeaderSearch } from "./header-search";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

/** True while `name` is the open panel on the current page. */
function useIsOpen(name: MobilePanel) {
  const pathname = usePathname();
  const panel = useUiStore((state) => state.panel);
  const openedOn = useUiStore((state) => state.openedOn);
  return panel === name && openedOn === pathname;
}

type ToggleProps = { label: string };

/** Search icon in the mobile header. Opens the search panel. */
export function MobileSearchToggle({ label }: ToggleProps) {
  const pathname = usePathname();
  const open = useIsOpen("search");
  const openPanel = useUiStore((state) => state.openPanel);
  const closePanel = useUiStore((state) => state.closePanel);

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls="mobile-search"
      onClick={() => (open ? closePanel() : openPanel("search", pathname))}
      className={cn(iconButtonClass, "text-foreground")}
    >
      <Search className="size-[22px]" strokeWidth={1.75} aria-hidden />
    </button>
  );
}

/** Hamburger in the mobile header. Opens the menu panel. */
export function MobileMenuToggle({ label }: ToggleProps) {
  const pathname = usePathname();
  const open = useIsOpen("menu");
  const openPanel = useUiStore((state) => state.openPanel);
  const closePanel = useUiStore((state) => state.closePanel);
  const Icon = open ? X : Menu;

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls="mobile-menu"
      onClick={() => (open ? closePanel() : openPanel("menu", pathname))}
      className={cn(iconButtonClass, "text-foreground")}
    >
      <Icon className="size-[22px]" strokeWidth={1.75} aria-hidden />
    </button>
  );
}

type PanelsProps = {
  locale: Locale;
  search: { action: string; label: string; placeholder: string };
  login: { href: string; label: string };
  profile: { href: string; label: string };
  labels: { language: string; theme: string };
};

/** The two dropdown panels under the mobile header. Only one is open at a time. */
export function MobilePanels({
  locale,
  search,
  login,
  profile,
  labels,
}: PanelsProps) {
  const searchOpen = useIsOpen("search");
  const menuOpen = useIsOpen("menu");
  const closePanel = useUiStore((state) => state.closePanel);
  const anyOpen = searchOpen || menuOpen;

  useEffect(() => {
    if (!anyOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [anyOpen, closePanel]);

  return (
    <>
      {searchOpen && (
        <div
          id="mobile-search"
          className="absolute inset-x-0 top-full border-b border-border bg-background px-6 pt-3 pb-4 md:hidden"
        >
          <HeaderSearch
            {...search}
            size="lg"
            autoFocus
            // Same-page searches keep the pathname, so close the panel on submit.
            onSubmit={closePanel}
          />
        </div>
      )}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full flex min-h-14 items-center gap-1 border-b border-border bg-background px-6 py-2 md:hidden"
        >
          <AccountLink variant="menu" login={login} profile={profile} />
          <LanguageSwitcher locale={locale} label={labels.language} />
          <ThemeToggle label={labels.theme} />
        </div>
      )}
    </>
  );
}
