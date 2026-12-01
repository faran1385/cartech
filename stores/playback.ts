import { create } from "zustand";

type PlaybackState = {
  /** Whole seconds into the video on screen. */
  time: number;
  /** A jump asked for from outside the player; `id` makes each one new. */
  jump: { seconds: number; id: number } | null;
  setTime: (seconds: number) => void;
  jumpTo: (seconds: number) => void;
  reset: () => void;
};

/**
 * The link between the player and the rest of the watch page (timestamps in
 * comments). Changes several times a minute, so it is never saved.
 */
export const usePlaybackStore = create<PlaybackState>()((set) => ({
  time: 0,
  jump: null,
  setTime: (time) => set({ time }),
  jumpTo: (seconds) =>
    set((state) => ({ jump: { seconds, id: (state.jump?.id ?? 0) + 1 } })),
  reset: () => set({ time: 0, jump: null }),
}));
