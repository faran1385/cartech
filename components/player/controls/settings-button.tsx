"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { controlClass } from "../button-class";
import { usePlayerApi, usePlayerConfig, useRuntime } from "../player-context";
import { selectSettings } from "../player-runtime";
import { iconProps } from "./icon-props";

export function SettingsButton() {
  useRenderCount("Settings button");
  const { text } = usePlayerConfig();
  const { settingsButton, toggleSettings } = usePlayerApi();
  const open = useRuntime(selectSettings);

  return (
    <button
      ref={settingsButton}
      type="button"
      aria-label={text.settings}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={toggleSettings}
      className={controlClass}
    >
      <SlidersHorizontal {...iconProps} />
    </button>
  );
}
