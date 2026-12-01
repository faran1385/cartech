import {
  Captions,
  Download,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CSSProperties, Ref } from "react";
import { cn } from "@/lib/cn";
import { formatClock, formatPercent } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { WatchContent } from "@/lib/i18n/server";
import { controlClass } from "./button-class";
import { formatRate } from "./settings-panel";

type Props = {
  locale: Locale;
  text: WatchContent["player"];
  /** Which buttons fit: miniplayer, phones, a narrow column or a wide one. */
  size: "mini" | "compact" | "medium" | "wide";
  playing: boolean;
  time: number;
  duration: number;
  chapter: string;
  volume: number;
  muted: boolean;
  rate: number;
  captionsOn: boolean;
  settingsOpen: boolean;
  fullscreen: boolean;
  downloadUrl: string | null;
  settingsRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  onMute: () => void;
  onVolume: (volume: number) => void;
  onCaptions: () => void;
  onRate: () => void;
  onSettings: () => void;
  onMiniplayer: () => void;
  onFullscreen: () => void;
};

const iconProps = {
  className: "size-[22px]",
  strokeWidth: 1.75,
  "aria-hidden": true,
} as const;

/** The row of buttons under the progress bar. */
export function PlayerControls({
  locale,
  text,
  size,
  playing,
  time,
  duration,
  chapter,
  volume,
  muted,
  rate,
  captionsOn,
  settingsOpen,
  fullscreen,
  downloadUrl,
  settingsRef,
  onToggle,
  onMute,
  onVolume,
  onCaptions,
  onRate,
  onSettings,
  onMiniplayer,
  onFullscreen,
}: Props) {
  const mini = size === "mini";
  const compact = mini || size === "compact";
  const silent = muted || volume === 0;
  const level = silent ? 0 : volume;
  const rateLabel = formatRate(locale, rate);

  return (
    <div className="flex items-center">
      <button
        type="button"
        aria-label={playing ? text.pause : text.play}
        onClick={onToggle}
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
      {(mini || !compact) && (
        <button
          type="button"
          aria-label={silent ? text.unmute : text.mute}
          onClick={onMute}
          // Phones have their own volume buttons, and no room in the corner.
          className={cn(controlClass, mini && "max-md:hidden")}
        >
          {silent ? <VolumeX {...iconProps} /> : <Volume2 {...iconProps} />}
        </button>
      )}
      {size === "wide" && (
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={level}
          aria-label={text.volume}
          aria-valuetext={formatPercent(locale, Math.round(level * 100))}
          onChange={(event) => onVolume(Number(event.target.value))}
          style={{ "--level": `${level * 100}%` } as CSSProperties}
          className="volume-range h-11 w-[72px] flex-none cursor-pointer focus-visible:outline-screen-accent"
        />
      )}
      <span
        className={cn(
          "tabular ml-2 text-[13px] whitespace-nowrap",
          !compact && "ml-3 text-[14px]",
        )}
      >
        <bdi dir="ltr">
          <span className="font-bold">
            {formatClock(locale, Math.floor(time))}
          </span>{" "}
          <span className="text-on-screen/75">
            / {formatClock(locale, duration)}
          </span>
        </bdi>
      </span>
      {!compact && (
        <span aria-hidden className="mx-3 h-4 w-px flex-none bg-on-screen/30" />
      )}
      <span
        dir="auto"
        className={cn(
          "min-w-0 flex-1 truncate text-left text-[13px] text-on-screen/85",
          compact ? "ml-2.5" : "text-[14px]",
        )}
      >
        {chapter}
      </span>
      <div className="-mr-2.5 flex flex-none items-center">
        <button
          type="button"
          aria-label={text.subtitles}
          aria-pressed={captionsOn}
          onClick={onCaptions}
          className={controlClass}
        >
          <Captions {...iconProps} />
        </button>
        {!compact && (
          <button
            type="button"
            aria-label={text.speedChange.replace("{speed}", rateLabel)}
            title={text.speed}
            onClick={onRate}
            className={cn(
              controlClass,
              "tabular w-auto min-w-11 px-2 text-[15px] font-bold",
            )}
          >
            <bdi dir="ltr">{rateLabel}</bdi>
          </button>
        )}
        <button
          ref={settingsRef}
          type="button"
          aria-label={text.settings}
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
          onClick={onSettings}
          className={controlClass}
        >
          <SlidersHorizontal {...iconProps} />
        </button>
        {!compact && downloadUrl && (
          <a
            href={downloadUrl}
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
            onClick={onMiniplayer}
            className={controlClass}
          >
            <PictureInPicture2 {...iconProps} />
          </button>
        )}
        <button
          type="button"
          aria-label={fullscreen ? text.exitFullscreen : text.fullscreen}
          onClick={onFullscreen}
          className={controlClass}
        >
          {fullscreen ? (
            <Minimize {...iconProps} />
          ) : (
            <Maximize {...iconProps} />
          )}
        </button>
      </div>
    </div>
  );
}
