"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { countries, getCountry, type CountryCode } from "@/lib/auth/countries";
import { onlyDigits } from "@/lib/auth/validation";
import type { AuthContent } from "@/lib/i18n/server";

type Props = {
  value: CountryCode;
  onChange: (code: CountryCode) => void;
  text: AuthContent["countryPicker"];
  names: AuthContent["countries"];
};

function Flag({ code }: { code: CountryCode }) {
  return (
    <Image
      src={`/flags/${code}.svg`}
      alt=""
      width={24}
      height={16}
      className="flex-none rounded-[3px] ring-1 ring-border"
    />
  );
}

/**
 * Dial code button with a searchable country list. Focus stays in the search
 * box: arrows move, Enter picks, Escape closes. The list is positioned against
 * the nearest positioned parent (the phone field).
 */
export function CountryPicker({ value, onChange, text, names }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const selected = getCountry(value);

  const term = query.trim().toLowerCase();
  const digits = onlyDigits(term);
  const matches = countries.filter(
    ({ code, dial }) =>
      !term ||
      names[code].toLowerCase().includes(term) ||
      (digits !== "" && dial.includes(digits)),
  );
  const optionId = (code: CountryCode) => `${id}-${code}`;

  function show() {
    setQuery("");
    setActive(countries.findIndex((country) => country.code === value));
    setOpen(true);
    requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
  }

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function pick(code: CountryCode) {
    onChange(code);
    close();
  }

  function move(index: number) {
    setActive(index);
    const country = matches[index];
    if (country) {
      document
        .getElementById(optionId(country.code))
        ?.scrollIntoView({ block: "nearest" });
    }
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      move(Math.min(Math.max(active + step, 0), matches.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault(); // Never submits the form around the picker.
      if (matches[active]) pick(matches[active].code);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  return (
    <div
      className="flex flex-none"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`${text.button.replace("{dial}", selected.dial)}, ${names[selected.code]}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        // Keeps focus where it is, so a click on the open button just closes.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => (open ? setOpen(false) : show())}
        className="flex h-[50px] cursor-pointer items-center gap-1.5 rounded-s-[13px] border-e border-border ps-4 pe-2.5 text-base font-medium transition-colors hover:bg-surface"
      >
        <Flag code={selected.code} />
        <span dir="ltr">{selected.dial}</span>
        <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden />
      </button>

      <div
        className={cn(
          "absolute start-0 top-full z-20 mt-2 w-[min(100%,360px)] rounded-xl border border-border bg-elevated p-2 shadow-menu duration-200 ease-out",
          open
            ? "visible opacity-100 transition-opacity"
            : "invisible opacity-0 transition-[opacity,visibility]",
        )}
      >
        <input
          ref={search}
          type="search"
          role="combobox"
          aria-label={text.search}
          aria-expanded={open}
          aria-controls={id}
          aria-activedescendant={
            matches[active] ? optionId(matches[active].code) : undefined
          }
          placeholder={text.search}
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
          className="search-input mb-1 h-11 w-full rounded-md border border-border bg-background px-4 text-base outline-none transition-colors placeholder:text-muted focus:border-brand focus-visible:outline-none md:text-[15px]"
        />
        <ul
          id={id}
          role="listbox"
          aria-label={text.list}
          // Scrolls natively while the page uses smooth scrolling.
          data-lenis-prevent
          className="max-h-[232px] overflow-y-auto overscroll-contain"
        >
          {matches.map((country, index) => (
            <li
              key={country.code}
              id={optionId(country.code)}
              role="option"
              aria-selected={country.code === value}
              onPointerMove={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(country.code)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 text-[15px]",
                index === active && "bg-surface",
                country.code === value && "bg-brand-tint font-bold",
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Flag code={country.code} />
                {names[country.code]}
              </span>
              <span dir="ltr" className="font-medium text-muted">
                {country.dial}
              </span>
            </li>
          ))}
        </ul>
        {matches.length === 0 && (
          <p role="status" className="px-3 py-3 text-[15px] text-muted">
            {text.empty}
          </p>
        )}
      </div>
    </div>
  );
}
