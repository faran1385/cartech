"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tab<T extends string> = { value: T; label: string };

type ListProps<T extends string> = {
  /** Accessible name of the tab list. */
  label: string;
  /** Prefix shared with the panels, from useId(). */
  id: string;
  tabs: Tab<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/**
 * Underlined tabs. Equal widths on phones, side by side from 768px. Arrows move
 * between tabs (mirrored in right-to-left pages), Home and End jump.
 */
export function TabList<T extends string>({
  label,
  id,
  tabs,
  value,
  onChange,
  className,
}: ListProps<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const current = tabs.findIndex((tab) => tab.value === value);
    const last = tabs.length - 1;
    const moves: Record<string, number> = {
      [rtl ? "ArrowLeft" : "ArrowRight"]: current === last ? 0 : current + 1,
      [rtl ? "ArrowRight" : "ArrowLeft"]: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = moves[event.key];
    onChange(tabs[next].value);
    buttons.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className={cn("flex md:gap-9", className)}
    >
      {tabs.map((tab, index) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.value}`}
            aria-selected={selected}
            aria-controls={`${id}-panel-${tab.value}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative h-[52px] flex-1 cursor-pointer text-[15px] font-medium whitespace-nowrap text-muted transition-colors -outline-offset-2 hover:text-foreground md:h-14 md:flex-none md:px-1 md:text-base",
              selected &&
                "font-bold text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand-action",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

type PanelProps = {
  id: string;
  value: string;
  active: boolean;
  className?: string;
  children: ReactNode;
};

/** Stays mounted while hidden, so typed form values survive a tab switch. */
export function TabPanel({
  id,
  value,
  active,
  className,
  children,
}: PanelProps) {
  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${value}`}
      aria-labelledby={`${id}-tab-${value}`}
      hidden={!active}
      className={className}
    >
      {children}
    </div>
  );
}
