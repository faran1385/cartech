"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useId, type CSSProperties } from "react";
import {
  segmentedItemClass,
  segmentedTrackClass,
} from "@/components/ui/segmented";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/cn";

const options = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

type Props = {
  labels: { label: string; light: string; dark: string; system: string };
};

/** Light / Dark / System. The saved theme is only known on the client. */
export function ThemeOptions({ labels }: Props) {
  const { theme, setTheme } = useTheme();
  // Next keeps previous pages in the DOM, so the radio group name must be unique.
  const name = useId();
  const hydrated = useHydrated();
  const active = hydrated
    ? options.findIndex((option) => option.value === theme)
    : -1;

  return (
    <div
      role="radiogroup"
      aria-label={labels.label}
      className={cn(segmentedTrackClass, "relative")}
    >
      {/* One highlight that slides to the chosen option. Mounted only once the
          theme is known, so it appears in place instead of sliding in. */}
      {active >= 0 && (
        <span
          aria-hidden
          className="segment-indicator absolute inset-y-1 start-1 w-[calc((100%-1rem)/3)] rounded-[9px] border border-border bg-elevated"
          style={{ "--segment": active } as CSSProperties}
        />
      )}
      {options.map(({ value, icon: Icon }, index) => {
        const checked = index === active;
        return (
          <label
            key={value}
            className={cn(
              segmentedItemClass,
              "relative has-focus-visible:outline-2 has-focus-visible:outline-brand",
              checked && "text-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={checked}
              onChange={() => setTheme(value)}
              className="sr-only"
            />
            {/* Very narrow phones keep the words and drop the icons. */}
            <Icon
              className="size-4 max-[359px]:hidden"
              strokeWidth={1.75}
              aria-hidden
            />
            {labels[value]}
          </label>
        );
      })}
    </div>
  );
}
