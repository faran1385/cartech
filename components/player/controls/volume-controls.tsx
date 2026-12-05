"use client";

import { Volume2, VolumeX } from "lucide-react";
import type { CSSProperties } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { formatPercent } from "@/lib/format";
import { usePlayerStore } from "@/stores/player";
import { controlClass } from "../button-class";
import { usePlayerApi, usePlayerConfig } from "../player-context";
import { iconProps } from "./icon-props";

/** Both follow the volume, and nothing else does. */
export function MuteButton({ mini }: { mini: boolean }) {
  useRenderCount("Volume");
  const { text } = usePlayerConfig();
  const { toggleMute } = usePlayerApi();
  const silent = usePlayerStore((state) => state.muted || state.volume === 0);

  return (
    <button
      type="button"
      aria-label={silent ? text.unmute : text.mute}
      onClick={toggleMute}
      // Phones have their own volume buttons, and no room in the corner.
      className={cn(controlClass, mini && "max-md:hidden")}
    >
      {silent ? <VolumeX {...iconProps} /> : <Volume2 {...iconProps} />}
    </button>
  );
}

export function VolumeSlider() {
  const { locale, text } = usePlayerConfig();
  const { changeVolume } = usePlayerApi();
  const level = usePlayerStore((state) =>
    state.muted || state.volume === 0 ? 0 : state.volume,
  );

  return (
    <input
      type="range"
      min={0}
      max={1}
      step={0.05}
      value={level}
      aria-label={text.volume}
      aria-valuetext={formatPercent(locale, Math.round(level * 100))}
      onChange={(event) => changeVolume(Number(event.target.value))}
      style={{ "--level": `${level * 100}%` } as CSSProperties}
      className="volume-range h-11 w-[72px] flex-none cursor-pointer focus-visible:outline-screen-accent"
    />
  );
}
