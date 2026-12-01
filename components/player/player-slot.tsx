"use client";

import { useLayoutEffect, useRef } from "react";
import { placePlayer, returnPlayer } from "@/lib/player/stage";
import { useMiniPlayerStore, type PlayerSession } from "@/stores/mini-player";
import { PlayerPlaceholder } from "./player-placeholder";

/**
 * The player's place on the lesson page. The player itself belongs to the
 * layout (player-host.tsx) and is only visiting: when this page is left, it
 * goes to the miniplayer.
 */
export function PlayerSlot({ session }: { session: PlayerSession }) {
  const place = useRef<HTMLDivElement>(null);
  const { lessonKey, video } = session.player;

  // Layout effects, so the player is moved out before this place is hidden or
  // removed. Next.js hides pages it keeps, which also runs the clean-up.
  useLayoutEffect(() => {
    if (!place.current) return;
    placePlayer(place.current);
    return () => {
      returnPlayer();
      useMiniPlayerStore.getState().leave();
    };
  }, [lessonKey]);

  useLayoutEffect(() => {
    useMiniPlayerStore.getState().dock(session);
  }, [session]);

  return (
    <div className="relative">
      {/* Stays underneath, so the picture is there until the player is. */}
      <PlayerPlaceholder poster={video.poster} />
      <div ref={place} className="absolute inset-0" />
    </div>
  );
}
