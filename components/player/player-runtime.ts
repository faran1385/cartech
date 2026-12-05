import { createStore, type StoreApi } from "zustand/vanilla";
import type { Range } from "@/lib/player/ranges";

export type PlayerSize = "mini" | "compact" | "medium" | "wide";

/**
 * Everything about one player that the screen shows and that changes while it
 * plays. It lives outside React: the video's events write to it, and each part
 * of the player subscribes to the one slice it draws. The player itself
 * (video-player.tsx) subscribes to almost none of it, so a tick of the clock
 * renders the clock, not the player.
 */
export type RuntimeState = {
  /** Seconds into the video, as precise as the browser reports it. */
  time: number;
  /** The stretches of the file that have been downloaded. */
  buffered: Range[];
  playing: boolean;
  /** Has played at least once in this visit. */
  started: boolean;
  ended: boolean;
  waiting: boolean;
  failed: boolean;
  /** The controls were woken by recent activity. */
  awake: boolean;
  /** The shape of player the settings were opened in (true: mini); null: closed. */
  settingsIn: boolean | null;
  fullscreen: boolean;
  /** In the miniplayer, and not full screen. */
  small: boolean;
  size: PlayerSize;
};

export type PlayerRuntime = StoreApi<RuntimeState>;

export function createPlayerRuntime(initial: {
  start: number;
  mini: boolean;
}): PlayerRuntime {
  return createStore<RuntimeState>()(() => ({
    time: initial.start,
    buffered: [],
    playing: false,
    started: false,
    ended: false,
    waiting: false,
    failed: false,
    awake: true,
    settingsIn: null,
    fullscreen: false,
    small: initial.mini,
    // The real width is measured before the first paint (player-layout-sync.tsx).
    size: initial.mini ? "mini" : "compact",
  }));
}

/** Writes only what differs, so saying the same thing twice tells nobody. */
export function patch(runtime: PlayerRuntime, partial: Partial<RuntimeState>) {
  runtime.setState((state) => {
    for (const key of Object.keys(partial) as (keyof RuntimeState)[]) {
      if (!Object.is(state[key], partial[key])) return partial;
    }
    return state;
  });
}

export function sameRanges(before: Range[], after: Range[]) {
  return (
    before.length === after.length &&
    before.every(
      (range, index) =>
        range[0] === after[index][0] && range[1] === after[index][1],
    )
  );
}

/** Settings stay open only in the shape of player they were opened in. */
export const selectSettings = (state: RuntimeState) =>
  state.settingsIn === state.small;

/** The controls stay while paused, failed or in a menu, and otherwise fade. */
export const selectVisible = (state: RuntimeState) =>
  !state.playing || state.failed || selectSettings(state) || state.awake;

export const selectCompact = (state: RuntimeState) =>
  state.size === "mini" || state.size === "compact";
