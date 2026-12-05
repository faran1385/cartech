"use client";

import { useEffect } from "react";
import { usePlayerStore } from "@/stores/player";
import { usePlayerApi } from "./player-context";

/**
 * Passes the saved volume, mute and speed on to the video. It subscribes to
 * them so the player does not have to: dragging the volume renders this and
 * the slider, nothing else. Draws nothing.
 */
export function MediaPrefsSync({ src }: { src: string }) {
  const { element } = usePlayerApi();
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const rate = usePlayerStore((state) => state.rate);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    node.volume = volume;
    node.muted = muted;
    node.defaultPlaybackRate = rate;
    node.playbackRate = rate;
  }, [element, volume, muted, rate, src]);

  return null;
}
