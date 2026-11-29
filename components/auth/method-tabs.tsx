"use client";

import { Mail, Smartphone } from "lucide-react";
import { useId, type CSSProperties } from "react";
import {
  segmentedItemClass,
  segmentedTrackClass,
} from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import type { AuthContent } from "@/lib/i18n/server";
import type { AuthMethod } from "@/types/auth";

const methods = [
  { value: "phone", icon: Smartphone },
  { value: "email", icon: Mail },
] as const;

type Props = {
  label: string;
  value: AuthMethod;
  onChange: (method: AuthMethod) => void;
  text: AuthContent["method"];
};

/** Phone / Email switch, with the same sliding highlight as the theme options. */
export function MethodTabs({ label, value, onChange, text }: Props) {
  // Next keeps previous pages in the DOM, so the radio group name must be unique.
  const name = useId();
  const active = methods.findIndex((method) => method.value === value);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(segmentedTrackClass, "relative")}
    >
      <span
        aria-hidden
        className="segment-indicator absolute inset-y-1 start-1 w-[calc((100%-0.75rem)/2)] rounded-[9px] border border-border bg-elevated"
        style={{ "--segment": active } as CSSProperties}
      />
      {methods.map(({ value: method, icon: Icon }) => (
        <label
          key={method}
          className={cn(
            segmentedItemClass,
            "relative text-[15px] has-focus-visible:outline-2 has-focus-visible:outline-brand",
            method === value && "text-foreground",
          )}
        >
          <input
            type="radio"
            name={name}
            value={method}
            checked={method === value}
            onChange={() => onChange(method)}
            className="sr-only"
          />
          <Icon className="size-4" strokeWidth={1.75} aria-hidden />
          {text[method]}
        </label>
      ))}
    </div>
  );
}
