"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useStore } from "zustand";
import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";
import type { WatchContent } from "@/lib/i18n/server";
import { usePlayerStore } from "@/stores/player";
import type { LessonVideo } from "@/types/watch";
import { CaptionLine } from "./caption-line";
import { CenterIndicator } from "./center-indicator";
import { ControlsOverlay } from "./controls-overlay";
import { ErrorOverlay } from "./error-overlay";
import { MediaPrefsSync } from "./media-prefs-sync";
import { pickQuality } from "./pick-quality";
import { createPlayerApi } from "./player-api";
import {
  PlayerApiContext,
  PlayerConfigContext,
  type PlayerConfig,
} from "./player-context";
import { playerFrameClass } from "./player-frame";
import { usePlayerLayoutSync } from "./player-layout-sync";
import { createPlayerRuntime } from "./player-runtime";
import { ResumeBadge } from "./resume-badge";
import { SettingsLayer } from "./settings-layer";
import { SurfaceButton } from "./surface-button";
import type { TimelineHandle } from "./timeline";
import { useProgress } from "./use-progress";

export type VideoPlayerProps = {
  lessonKey: string;
  locale: Locale;
  video: LessonVideo;
  /** How much the account says was watched, 0 to 100. */
  watchedPercent: number;
  text: WatchContent["player"];
};

type Props = VideoPlayerProps & {
  /** Showing in the miniplayer rather than on the lesson's page. */
  mini: boolean;
  /** Goes to the miniplayer, or from it back to the lesson. */
  onMiniplayer: () => void;
};

/**
 * The frame of the video player: the video element and the parts around it.
 *
 * It holds no state that changes while the video plays. The video's events
 * write to the runtime store (player-runtime.ts) through the functions in
 * player-api.ts, and the clock, the buttons, the subtitles, the spinner and
 * the settings each subscribe to their own slice. So a tick of the clock, a
 * volume change or a new subtitle line renders the part that shows it.
 *
 * Loaded in the browser only, once the saved preferences are in place (see
 * player-host.tsx).
 */
export default function VideoPlayer({
  lessonKey,
  locale,
  video,
  watchedPercent,
  text,
  mini,
  onMiniplayer,
}: Props) {
  useRenderCount("Player shell");
  const frame = useRef<HTMLElement>(null);
  const element = useRef<HTMLVideoElement>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const timeline = useRef<TimelineHandle>(null);
  const lastTick = useRef<number | null>(null);
  const latest = useRef({ video, onMiniplayer });
  const progress = useProgress(lessonKey);

  /** Where this visit starts: where it was left, unless it was finished. */
  const [start] = useState(() => {
    const saved =
      usePlayerStore.getState().lessons[lessonKey]?.position ??
      (watchedPercent / 100) * video.durationSeconds;
    return saved >= video.durationSeconds - 2 ? 0 : Math.floor(saved);
  });
  /** What to do once the video has loaded; null once it has. */
  const pending = useRef<{ time: number; play: boolean } | null>({
    time: start,
    play: false,
  });

  const [api] = useState(() =>
    createPlayerApi({
      runtime: createPlayerRuntime({ start, mini }),
      start,
      frame,
      element,
      settingsButton,
      timeline,
      progress,
      pending,
      lastTick,
      latest,
    }),
  );
  const config = useMemo<PlayerConfig>(
    () => ({
      locale,
      text,
      video,
      langs: video.subtitles.map((track) => track.lang),
    }),
    [locale, text, video],
  );

  // The functions in `api` read the latest props from here when they run.
  useLayoutEffect(() => {
    latest.current = { video, onMiniplayer };
  });
  // Measures the frame before the first paint, so the right controls show.
  usePlayerLayoutSync(api, mini);

  const chosenQuality = usePlayerStore((state) => state.quality);
  const quality = pickQuality(video.qualities, chosenQuality);
  const [probe] = useState(() => document.createElement("video"));
  const source =
    quality.sources.find((item) => probe.canPlayType(item.type)) ??
    quality.sources[0];
  const small = useStore(api.runtime, (state) => state.small);

  useEffect(() => api.catchUp(), [api]);
  useEffect(() => api.attach(), [api]);
  useEffect(() => api.dispose, [api]);

  return (
    <PlayerConfigContext value={config}>
      <PlayerApiContext value={api}>
        <section
          ref={frame}
          aria-label={text.label}
          onKeyDown={api.onKeyDown}
          onPointerMove={api.onPointerMove}
          onPointerLeave={api.onPointerLeave}
          className={cn(
            playerFrameClass,
            "select-none [&:fullscreen]:rounded-none [&:fullscreen]:border-0",
            small && "size-full md:rounded-none md:border-0",
          )}
        >
          <video
            ref={element}
            src={source.src}
            poster={video.poster}
            playsInline
            preload="metadata"
            className="absolute inset-0 size-full object-contain"
            {...api.media}
          >
            {video.subtitles.map((track) => (
              <track
                key={track.lang}
                kind="subtitles"
                src={track.src}
                srcLang={track.lang}
              />
            ))}
          </video>

          <SurfaceButton />
          <CenterIndicator />
          <ResumeBadge />
          <CaptionLine />
          <ErrorOverlay />
          <ControlsOverlay />
          <SettingsLayer />

          <MediaPrefsSync src={source.src} />
        </section>
      </PlayerApiContext>
    </PlayerConfigContext>
  );
}
