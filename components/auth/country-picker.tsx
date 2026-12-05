"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import {
  memo,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { useRenderCount } from "@/components/dev/render-meter";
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

type OptionProps = {
  id: string;
  code: CountryCode;
  dial: string;
  name: string;
  index: number;
  /** Under the arrow keys or the pointer. */
  active: boolean;
  selected: boolean;
  onActive: (index: number) => void;
  onPick: (code: CountryCode) => void;
};

/**
 * One country in the list. Memoized: moving the pointer from one row to the
 * next changes `active` for two rows, so only those two are drawn again.
 */
const CountryOption = memo(function CountryOption({
  id,
  code,
  dial,
  name,
  index,
  active,
  selected,
  onActive,
  onPick,
}: OptionProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={selected}
      onPointerMove={() => onActive(index)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onPick(code)}
      className={cn(
        "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 text-[15px]",
        active && "bg-surface",
        selected && "bg-brand-tint font-bold",
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <Flag code={code} />
        {name}
      </span>
      <span dir="ltr" className="font-medium text-muted">
        {dial}
      </span>
    </li>
  );
});

type ListProps = {
  id: string;
  open: boolean;
  value: CountryCode;
  names: AuthContent["countries"];
  text: AuthContent["countryPicker"];
  searchRef: RefObject<HTMLInputElement | null>;
  onPick: (code: CountryCode) => void;
};

/**
 * The search box and the list. What is typed and which row is under the
 * pointer live here, so neither renders the button or the phone field.
 */
function CountryList({
  id,
  open,
  value,
  names,
  text,
  searchRef,
  onPick,
}: ListProps) {
  useRenderCount("Country list");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);

  // Each time it opens: an empty search, and the current country under the arrows.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(countries.findIndex((country) => country.code === value));
    }
  }

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    const digits = onlyDigits(term);
    return countries.filter(
      ({ code, dial }) =>
        !term ||
        names[code].toLowerCase().includes(term) ||
        (digits !== "" && dial.includes(digits)),
    );
  }, [query, names]);
  const optionId = (code: CountryCode) => `${id}-${code}`;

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
      if (matches[active]) onPick(matches[active].code);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onPick(value);
    }
  }

  return (
    <>
      <input
        ref={searchRef}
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
          <CountryOption
            key={country.code}
            id={optionId(country.code)}
            code={country.code}
            dial={country.dial}
            name={names[country.code]}
            index={index}
            active={index === active}
            selected={country.code === value}
            onActive={setActive}
            onPick={onPick}
          />
        ))}
      </ul>
      {matches.length === 0 && (
        <p role="status" className="px-3 py-3 text-[15px] text-muted">
          {text.empty}
        </p>
      )}
    </>
  );
}

/**
 * Dial code button with a searchable country list. Focus stays in the search
 * box: arrows move, Enter picks, Escape closes. The list is positioned against
 * the nearest positioned parent (the phone field).
 *
 * This part owns only whether the list is open. It is memoized, so typing in
 * the phone number next to it does not render it.
 */
export const CountryPicker = memo(function CountryPicker({
  value,
  onChange,
  text,
  names,
}: Props) {
  useRenderCount("Country picker");
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const selected = getCountry(value);

  function show() {
    setOpen(true);
    requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
  }

  /** A country was chosen, or Escape was pressed (which says the same country). */
  const pick = useCallback(
    (code: CountryCode) => {
      onChange(code);
      setOpen(false);
      trigger.current?.focus();
    },
    [onChange],
  );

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
        <CountryList
          id={id}
          open={open}
          value={value}
          names={names}
          text={text}
          searchRef={search}
          onPick={pick}
        />
      </div>
    </div>
  );
});
