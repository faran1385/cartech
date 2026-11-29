"use client";

import Link from "next/link";
import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type Item = { label: string; href: string; icon: ReactNode };

type Props = {
  /** Accessible name of the button and the menu. */
  label: string;
  items: Item[];
  /** What the button shows. */
  children: ReactNode;
  triggerClassName?: string;
};

/**
 * Button that opens a short list of links, aligned to the button's end edge.
 * Arrows, Home and End move; Escape closes and returns to the button.
 */
export function Menu({ label, items, children, triggerClassName }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const [open, setOpen] = useState(false);

  function show(index: number) {
    setOpen(true);
    // The links can take focus once the new styles are applied.
    requestAnimationFrame(() =>
      links.current[index]?.focus({ preventScroll: true }),
    );
  }

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function onMenuKey(event: KeyboardEvent) {
    const current = links.current.indexOf(
      document.activeElement as HTMLAnchorElement,
    );
    const last = items.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current <= 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      links.current[moves[event.key]]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  return (
    <div
      className="relative flex-none"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        // Keeps focus where it is, so a click on the open button just closes.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => (open ? setOpen(false) : show(0))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show(event.key === "ArrowDown" ? 0 : items.length - 1);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        className={triggerClassName}
      >
        {children}
      </button>
      <div
        id={id}
        role="menu"
        aria-label={label}
        onKeyDown={onMenuKey}
        className={cn(
          "absolute end-0 top-full z-20 mt-1.5 flex min-w-[200px] flex-col rounded-lg border border-border bg-elevated p-1.5 whitespace-nowrap shadow-menu duration-200 ease-out",
          open
            ? "visible opacity-100 transition-opacity"
            : "invisible opacity-0 transition-[opacity,visibility]",
        )}
      >
        {items.map((item, index) => (
          <Link
            key={item.label}
            ref={(node) => {
              links.current[index] = node;
            }}
            href={item.href}
            role="menuitem"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="flex h-11 items-center gap-2.5 rounded-[10px] px-3 text-[15px] font-medium hover:bg-surface focus-visible:bg-surface"
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
