"use client";

import { useTheme } from "next-themes";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useHydrated } from "@/hooks/use-hydrated";
import { StaticThemeIcon, ThemeMorphIcon } from "./theme-morph-icon";

/** Shows the theme a click switches to: a moon in light mode, a sun in dark mode. */
export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // The saved theme is only known on the client.
  const hydrated = useHydrated();
  const dark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={iconButtonClass}
    >
      {hydrated ? (
        <ThemeMorphIcon sunny={dark} className="size-[19px]" />
      ) : (
        <StaticThemeIcon className="size-[19px]" />
      )}
    </button>
  );
}
