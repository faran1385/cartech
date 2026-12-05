"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { usePlayerStore } from "@/stores/player";
import { controlClass } from "../button-class";
import { usePlayerApi, usePlayerConfig } from "../player-context";
import { formatRate } from "../settings-panel";

/** Steps through the playback speeds. */
export function RateButton() {
  useRenderCount("Rate button");
  const { locale, text } = usePlayerConfig();
  const { cycleRate } = usePlayerApi();
  const rate = usePlayerStore((state) => state.rate);
  const label = formatRate(locale, rate);

  return (
    <button
      type="button"
      aria-label={text.speedChange.replace("{speed}", label)}
      title={text.speed}
      onClick={cycleRate}
      className={cn(
        controlClass,
        "tabular w-auto min-w-11 px-2 text-[15px] font-bold",
      )}
    >
      <bdi dir="ltr">{label}</bdi>
    </button>
  );
}
