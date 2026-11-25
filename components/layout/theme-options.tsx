"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";
import {
  segmentedActiveClass,
  segmentedItemClass,
  segmentedTrackClass,
} from "@/components/ui/segmented";
import { cn } from "@/lib/cn";

const options = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

type Props = {
  labels: { label: string; light: string; dark: string; system: string };
};

const noopSubscribe = () => () => {};

/** Light / Dark / System. The saved theme is only known on the client. */
export function ThemeOptions({ labels }: Props) {
  const { theme, setTheme } = useTheme();
  // Next keeps previous pages in the DOM, so the radio group name must be unique.
  const name = useId();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  return (
    <div
      role="radiogroup"
      aria-label={labels.label}
      className={segmentedTrackClass}
    >
      {options.map(({ value, icon: Icon }) => {
        const checked = hydrated && theme === value;
        return (
          <label
            key={value}
            className={cn(
              segmentedItemClass,
              "relative has-focus-visible:outline-2 has-focus-visible:outline-brand",
              checked && segmentedActiveClass,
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
