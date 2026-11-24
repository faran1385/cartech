"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/** Both icons are in the DOM and swapped with CSS, so there is no hydration mismatch. */
export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="inline-flex size-11 items-center justify-center text-muted transition-colors hover:text-foreground"
    >
      <Sun className="hidden size-[19px] dark:block" strokeWidth={1.75} aria-hidden />
      <Moon className="size-[19px] dark:hidden" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
