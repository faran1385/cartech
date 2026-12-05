"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";
import { Timeline } from "./timeline";

/**
 * The progress bar, connected. The clock ticks here, so this is the part that
 * renders several times a second, and only this.
 */
export function PlayerTimeline() {
  useRenderCount("Timeline");
  const { locale, text, video } = usePlayerConfig();
  const { timeline, seek } = usePlayerApi();
  const time = useRuntime((state) => state.time);
  const buffered = useRuntime((state) => state.buffered);

  return (
    <Timeline
      ref={timeline}
      locale={locale}
      time={time}
      duration={video.durationSeconds}
      buffered={buffered}
      chapters={video.chapters}
      labels={text}
      onSeek={seek}
    />
  );
}
