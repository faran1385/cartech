"use client";

import { LoaderCircle, Play, RotateCcw } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { usePlayerConfig, useRuntime } from "./player-context";

/** The spinner while it waits, or the big play (or replay) mark while paused. */
export function CenterIndicator() {
  useRenderCount("Center indicator");
  const { text } = usePlayerConfig();
  const small = useRuntime((state) => state.small);
  const waiting = useRuntime((state) => state.waiting);
  const playing = useRuntime((state) => state.playing);
  const failed = useRuntime((state) => state.failed);
  const ended = useRuntime((state) => state.ended);

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 bottom-[76px] flex items-center justify-center",
        !small && "md:bottom-24",
      )}
    >
      {waiting && !failed ? (
        <span role="status">
          <LoaderCircle
            className="size-10 animate-spin text-screen-accent"
            aria-hidden
          />
          <span className="sr-only">{text.loading}</span>
        </span>
      ) : (
        !playing &&
        !failed && (
          <span
            aria-hidden
            className={cn(
              "flex size-[52px] items-center justify-center rounded-full bg-screen-accent text-screen",
              !small && "md:size-20",
            )}
          >
            {ended ? (
              <RotateCcw
                className={cn("size-6", !small && "md:size-8")}
                strokeWidth={2.25}
              />
            ) : (
              <Play
                className={cn("size-6 fill-current", !small && "md:size-8")}
                strokeWidth={0}
              />
            )}
          </span>
        )
      )}
    </div>
  );
}
