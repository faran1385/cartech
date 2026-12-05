"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";
import { usePlayerConfig, useRuntime } from "../player-context";

/** "1:23 / 10:00". Renders once a second. */
export function TimeReadout({ compact }: { compact: boolean }) {
  useRenderCount("Time readout");
  const { locale, video } = usePlayerConfig();
  const seconds = useRuntime((state) => Math.floor(state.time));

  return (
    <span
      className={cn(
        "tabular ml-2 text-[13px] whitespace-nowrap",
        !compact && "ml-3 text-[14px]",
      )}
    >
      <bdi dir="ltr">
        <span className="font-bold">{formatClock(locale, seconds)}</span>{" "}
        <span className="text-on-screen/75">
          / {formatClock(locale, video.durationSeconds)}
        </span>
      </bdi>
    </span>
  );
}
