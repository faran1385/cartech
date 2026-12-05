"use client";

import { Pause, Play } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { controlClass } from "../button-class";
import { usePlayerApi, usePlayerConfig, useRuntime } from "../player-context";

export function PlayButton() {
  useRenderCount("Play button");
  const { text } = usePlayerConfig();
  const { toggle } = usePlayerApi();
  const playing = useRuntime((state) => state.playing);

  return (
    <button
      type="button"
      aria-label={playing ? text.pause : text.play}
      onClick={toggle}
      className={cn(controlClass, "-ml-2.5")}
    >
      {playing ? (
        <Pause
          className="size-[22px] fill-current"
          strokeWidth={0}
          aria-hidden
        />
      ) : (
        <Play
          className="size-[22px] fill-current"
          strokeWidth={0}
          aria-hidden
        />
      )}
    </button>
  );
}
