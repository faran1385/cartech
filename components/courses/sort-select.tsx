"use client";

import { ArrowUpDown } from "lucide-react";
import { useState } from "react";

type Props = {
  label: string;
  options: Record<string, string>;
  className?: string;
};

/**
 * Looks like the design's button, works as a native <select> laid over it.
 * Desktop shows the chosen option; phones only have room for the label.
 */
export function SortSelect({ label, options, className }: Props) {
  const [value, setValue] = useState(() => Object.keys(options)[0]);

  return (
    <div className={className}>
      <ArrowUpDown className="size-[18px]" strokeWidth={1.75} aria-hidden />
      <span aria-hidden>
        {label}
        <span className="hidden md:inline">: {options[value]}</span>
      </span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="absolute inset-0 w-full cursor-pointer appearance-none bg-elevated text-foreground opacity-0"
      >
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}
