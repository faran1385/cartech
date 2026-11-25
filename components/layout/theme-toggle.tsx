"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { iconButtonClass } from "@/components/ui/icon-button";

/** Both icons are in the DOM and swapped with CSS, so there is no hydration mismatch. */
export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={iconButtonClass}
    >
      <Sun className="hidden size-[19px] dark:block" strokeWidth={1.75} aria-hidden />
      <Moon className="size-[19px] dark:hidden" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
