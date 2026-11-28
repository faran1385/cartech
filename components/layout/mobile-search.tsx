"use client";

import { ArrowLeft, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useMobilePanel } from "@/hooks/use-mobile-panel";
import { cn } from "@/lib/cn";
import { HeaderSearch } from "./header-search";

type Props = {
  search: { action: string; label: string; placeholder: string };
  closeLabel: string;
};

/** How long the overlay stays after closing: the fade out in globals.css, plus a frame. */
const EXIT_MS = 220;

/**
 * Search icon in the mobile header. Tapping it turns the header bar itself into
 * the search field and dims the page behind it, fading in and out.
 * The overlay is positioned against the header bar.
 */
export function MobileSearch({ search, closeLabel }: Props) {
  const { open, show, close } = useMobilePanel("search");
  const toggle = useRef<HTMLButtonElement>(null);
  // The overlay stays mounted after closing until it has faded out.
  const [present, setPresent] = useState(false);
  // A new field for every opening, so it takes focus even mid-fade.
  const [session, setSession] = useState(0);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open || !present) return;
    const timer = window.setTimeout(() => setPresent(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, present]);

  /** For Back and Escape: keyboard users land where they started. */
  function dismiss() {
    close();
    toggle.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <button
        ref={toggle}
        type="button"
        aria-label={search.label}
        aria-expanded={open}
        onClick={() => {
          setSession((value) => value + 1);
          show();
        }}
        className={cn(iconButtonClass, "text-foreground")}
      >
        <Search className="size-[22px]" strokeWidth={1.75} aria-hidden />
      </button>

      {present && (
        <div
          data-state={open ? "open" : "closed"}
          data-scroll-lock={open || undefined}
          inert={!open}
          className="mobile-search md:hidden"
          // Tabbing out of the search closes it.
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (next && !event.currentTarget.contains(next)) close();
          }}
        >
          <div className="search-bar absolute inset-0 z-10 flex items-center gap-1 bg-background ps-3.5 pe-6">
            <button
              type="button"
              aria-label={closeLabel}
              onClick={dismiss}
              className={cn(iconButtonClass, "text-foreground")}
            >
              <ArrowLeft
                className="size-[22px] rtl:-scale-x-100"
                strokeWidth={1.75}
                aria-hidden
              />
            </button>
            <HeaderSearch
              key={session}
              {...search}
              autoFocus
              className="min-w-0 flex-1"
              // A search on the course list keeps the pathname, so close here too.
              onSubmit={close}
            />
          </div>
          <div
            aria-hidden
            onClick={close}
            className="search-scrim absolute inset-x-0 top-full mt-px h-dvh bg-scrim"
          />
        </div>
      )}
    </>
  );
}
