"use client";

import { Download, PictureInPicture2 } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { controlClass } from "./button-class";
import { CaptionsButton } from "./controls/captions-button";
import { ChapterLabel } from "./controls/chapter-label";
import { FullscreenButton } from "./controls/fullscreen-button";
import { iconProps } from "./controls/icon-props";
import { PlayButton } from "./controls/play-button";
import { RateButton } from "./controls/rate-button";
import { SettingsButton } from "./controls/settings-button";
import { TimeReadout } from "./controls/time-readout";
import { MuteButton, VolumeSlider } from "./controls/volume-controls";
import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";

/**
 * The row of buttons under the progress bar. It only decides which buttons fit
 * (that follows the player's size); each button follows its own state.
 */
export function PlayerControls() {
  useRenderCount("Controls bar");
  const { text, video } = usePlayerConfig();
  const { miniplayer } = usePlayerApi();
  const size = useRuntime((state) => state.size);
  const mini = size === "mini";
  const compact = mini || size === "compact";

  return (
    <div className="flex items-center">
      <PlayButton />
      {(mini || !compact) && <MuteButton mini={mini} />}
      {size === "wide" && <VolumeSlider />}
      <TimeReadout compact={compact} />
      {!compact && (
        <span aria-hidden className="mx-3 h-4 w-px flex-none bg-on-screen/30" />
      )}
      <ChapterLabel compact={compact} />
      <div className="-mr-2.5 flex flex-none items-center">
        <CaptionsButton />
        {!compact && <RateButton />}
        <SettingsButton />
        {!compact && video.downloadUrl && (
          <a
            href={video.downloadUrl}
            download
            aria-label={text.download}
            title={text.download}
            className={controlClass}
          >
            <Download {...iconProps} />
          </a>
        )}
        {!compact && (
          <button
            type="button"
            aria-label={text.miniplayer}
            title={text.miniplayer}
            onClick={miniplayer}
            className={controlClass}
          >
            <PictureInPicture2 {...iconProps} />
          </button>
        )}
        <FullscreenButton />
      </div>
    </div>
  );
}
