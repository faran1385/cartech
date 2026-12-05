"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { usePlayerApi, useRuntime } from "./player-context";
import { selectVisible } from "./player-runtime";

/**
 * Pressing the picture. Keyboards use the play button in the bar. It also hides
 * the pointer along with the controls, since it covers the whole picture.
 */
export function SurfaceButton() {
  useRenderCount("Surface");
  const { onSurface } = usePlayerApi();
  const visible = useRuntime(selectVisible);

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onSurface}
      className={cn(
        "absolute inset-0 size-full outline-none",
        visible ? "cursor-pointer" : "cursor-none",
      )}
    />
  );
}
