"use client";

import { useState } from "react";
import { fieldErrorClass } from "@/components/ui/field";
import { onlyDigits } from "@/lib/auth/validation";
import { cn } from "@/lib/cn";

export const CODE_LENGTH = 6;

type Props = {
  label: string;
  value: string;
  onChange: (code: string) => void;
  invalid?: boolean;
  describedBy?: string;
};

/**
 * Six boxes drawn over one real input, so pasting, SMS autofill, deleting and
 * screen readers behave like any text field. Codes read left to right.
 */
export function OtpInput({
  label,
  value,
  onChange,
  invalid,
  describedBy,
}: Props) {
  const [focused, setFocused] = useState(false);
  const cursor = Math.min(value.length, CODE_LENGTH - 1);

  return (
    <div dir="ltr" className="relative">
      <div aria-hidden className="grid grid-cols-6 gap-2">
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <span
            key={index}
            className={cn(
              "tabular flex h-[60px] items-center justify-center rounded-lg border bg-background text-2xl font-bold transition-colors",
              invalid
                ? fieldErrorClass
                : focused && index === cursor
                  ? "border-brand ring-1 ring-brand"
                  : "border-border",
            )}
          >
            {value[index]}
          </span>
        ))}
      </div>
      <input
        type="text"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        value={value}
        onChange={(event) =>
          onChange(onlyDigits(event.target.value).slice(0, CODE_LENGTH))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        // Typing always continues at the end, wherever the boxes were clicked.
        onSelect={(event) => {
          const end = event.currentTarget.value.length;
          event.currentTarget.setSelectionRange(end, end);
        }}
        className="absolute inset-0 size-full cursor-text text-base opacity-0"
      />
    </div>
  );
}
