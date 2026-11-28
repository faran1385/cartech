"use client";

import { Check } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  /** Accessible name of the list, and of the button together with the choice. */
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** What the button shows. */
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  /** Position of the menu; it opens from the start edge by default. */
  menuClassName?: string;
};

/**
 * Pick one option from a menu that fades in and out. Follows the listbox
 * pattern: arrows, Home and End move, Enter or Space picks, Escape closes.
 */
export function Dropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  children,
  className,
  triggerClassName,
  menuClassName,
}: Props<T>) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [active, setActive] = useState(selected);
  const optionId = (index: number) => `${id}-option-${index}`;

  function show() {
    setActive(selected);
    setOpen(true);
    // Visible from the first frame (only closing transitions visibility), but
    // the new styles have to be applied before the list can take focus.
    requestAnimationFrame(() => list.current?.focus({ preventScroll: true }));
  }

  function pick(index: number) {
    onChange(options[index].value);
    setOpen(false);
  }

  function onListKey(event: KeyboardEvent) {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (["Enter", " ", "Escape"].includes(event.key)) {
      event.preventDefault();
      if (event.key === "Escape") setOpen(false);
      else pick(active);
      // Keyboard users land back where they started.
      trigger.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div
      className={cn("relative", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`${label}: ${options[selected].label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        // Keeps focus where it is, so a click on the open button just closes.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show();
          }
        }}
        className={triggerClassName}
      >
        {children}
      </button>
      <ul
        ref={list}
        id={id}
        role="listbox"
        aria-label={label}
        aria-activedescendant={optionId(active)}
        tabIndex={-1}
        onKeyDown={onListKey}
        className={cn(
          "absolute start-0 top-full z-20 mt-2 flex min-w-full flex-col gap-0.5 rounded-lg border border-border bg-elevated p-1.5 whitespace-nowrap shadow-menu outline-none duration-200 ease-out",
          open
            ? "visible opacity-100 transition-opacity"
            : "invisible opacity-0 transition-[opacity,visibility]",
          menuClassName,
        )}
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={index === selected}
            onPointerMove={() => setActive(index)}
            onClick={() => pick(index)}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-[10px] px-3 text-[15px]",
              index === active && "bg-brand-tint",
              index === selected && "font-medium text-brand-action",
            )}
          >
            {option.label}
            <Check
              className={cn(
                "size-[18px] flex-none",
                index !== selected && "invisible",
              )}
              strokeWidth={2.25}
              aria-hidden
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
