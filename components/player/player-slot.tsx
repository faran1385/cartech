"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePlayerStore } from "@/stores/player";
import { PlayerPlaceholder } from "./player-placeholder";
import type { VideoPlayerProps } from "./video-player";

// The player is the heaviest thing on the page and only works in the browser.
const VideoPlayer = dynamic(() => import("./video-player"), { ssr: false });

/** Loads the saved preferences and place, then the player. */
export function PlayerSlot(props: VideoPlayerProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void Promise.resolve(usePlayerStore.persist.rehydrate()).then(() =>
      setReady(true),
    );
  }, []);

  return (
    <div className="relative">
      {/* Stays underneath, so the picture is there until the player is. */}
      <PlayerPlaceholder poster={props.video.poster} />
      {ready && (
        <div className="absolute inset-0">
          <VideoPlayer {...props} />
        </div>
      )}
    </div>
  );
}
