"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { usePlayerApi, useRuntime } from "./player-context";
import { selectVisible } from "./player-runtime";
import { PlayerControls } from "./player-controls";
import { PlayerTimeline } from "./player-timeline";

/** The bar at the bottom: the progress line and the buttons. Fades when idle. */
export function ControlsOverlay() {
  useRenderCount("Controls overlay");
  const { wake } = usePlayerApi();
  const small = useRuntime((state) => state.small);
  const visible = useRuntime(selectVisible);

  return (
    <div
      dir="ltr"
      onFocus={wake}
      className={cn(
        "absolute inset-x-0 bottom-0 bg-linear-to-t from-screen/90 via-screen/60 to-transparent px-3 pt-2 pb-0.5 transition-opacity duration-300",
        !small && "md:px-5 md:pt-6 md:pb-3",
        !visible &&
          "pointer-events-none opacity-0 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100",
      )}
    >
      <PlayerTimeline />
      <PlayerControls />
    </div>
  );
}
