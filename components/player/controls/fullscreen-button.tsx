"use client";

import { Maximize, Minimize } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { controlClass } from "../button-class";
import { usePlayerApi, usePlayerConfig, useRuntime } from "../player-context";
import { iconProps } from "./icon-props";

export function FullscreenButton() {
  useRenderCount("Fullscreen button");
  const { text } = usePlayerConfig();
  const { fullscreen: toggle } = usePlayerApi();
  const fullscreen = useRuntime((state) => state.fullscreen);

  return (
    <button
      type="button"
      aria-label={fullscreen ? text.exitFullscreen : text.fullscreen}
      onClick={toggle}
      className={controlClass}
    >
      {fullscreen ? <Minimize {...iconProps} /> : <Maximize {...iconProps} />}
    </button>
  );
}
