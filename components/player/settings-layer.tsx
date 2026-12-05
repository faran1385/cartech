"use client";

import { X } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { iconButtonClass } from "@/components/ui/icon-button";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";
import { selectCompact, selectSettings } from "./player-runtime";
import { SettingsContent } from "./settings-content";
import { SettingsPopover } from "./settings-popover";
import { useDesktop } from "./use-desktop";

/**
 * Where the settings show: a sheet on phones, a popover above the bar, or over
 * the picture in the miniplayer on a large screen. The panel inside is only
 * built while it is open.
 */
export function SettingsLayer() {
  useRenderCount("Settings layer");
  const { locale, text } = usePlayerConfig();
  const { settingsButton, closeSettings } = usePlayerApi();
  const open = useRuntime(selectSettings);
  const small = useRuntime((state) => state.small);
  const compact = useRuntime(selectCompact);
  const desktop = useDesktop();
  /** The miniplayer on a large screen shows its settings over the picture. */
  const overPicture = small && desktop;

  if (compact && !overPicture) {
    return (
      <Sheet open={open} onClose={closeSettings} label={text.settingsTitle}>
        <h2 className="text-lg font-bold">{text.settingsTitle}</h2>
        {/* Starts at the first page again each time it opens. */}
        {open && <SettingsContent />}
      </Sheet>
    );
  }
  if (!open) return null;

  return (
    <SettingsPopover
      locale={locale}
      label={text.settingsTitle}
      trigger={settingsButton}
      onClose={closeSettings}
      className={
        overPicture
          ? "inset-0 max-h-none w-auto rounded-none border-0"
          : undefined
      }
    >
      {overPicture && (
        <div className="flex items-center justify-between ps-3">
          <h2 className="font-bold">{text.settingsTitle}</h2>
          <button
            type="button"
            aria-label={text.close}
            onClick={closeSettings}
            className={cn(iconButtonClass, "cursor-pointer")}
          >
            <X className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
      <SettingsContent />
    </SettingsPopover>
  );
}
