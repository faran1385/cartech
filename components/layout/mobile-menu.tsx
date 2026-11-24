"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

type Props = {
  locale: Locale;
  links: { href: string; label: string }[];
  login: { href: string; label: string };
  labels: { menu: string; nav: string; language: string; theme: string };
};

/** Hamburger menu from the mobile design: link list, then Log in + language + theme row. */
export function MobileMenu({ locale, links, login, labels }: Props) {
  // The menu is open only for the page it was opened on, so navigating
  // to another page closes it without needing an effect.
  const pathname = usePathname();
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  const setOpen = (value: boolean) => setOpenedOn(value ? pathname : null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedOn(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={labels.menu}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="inline-flex size-11 items-center justify-center text-foreground"
      >
        {open ? (
          <X className="size-[22px]" strokeWidth={1.75} aria-hidden />
        ) : (
          <Menu className="size-[22px]" strokeWidth={1.75} aria-hidden />
        )}
      </button>

      {open && (
        <nav
          id="mobile-menu"
          aria-label={labels.nav}
          className="absolute inset-x-0 top-full flex flex-col border-b border-border bg-background px-6 pt-2 pb-4"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-[52px] items-center border-b border-border text-[17px] font-medium"
            >
              {link.label}
            </Link>
          ))}
          <div className="flex min-h-14 items-center gap-1">
            <Link
              href={login.href}
              onClick={() => setOpen(false)}
              className="me-auto flex h-11 items-center pe-4 text-[17px] font-medium text-brand-action"
            >
              {login.label}
            </Link>
            <LanguageSwitcher locale={locale} label={labels.language} />
            <ThemeToggle label={labels.theme} />
          </div>
        </nav>
      )}
    </>
  );
}
