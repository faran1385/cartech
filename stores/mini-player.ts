import { create } from "zustand";
import type { VideoPlayerProps } from "@/components/player/video-player";

/** The lesson the player has open, and the ways back to it. */
export type PlayerSession = {
  player: VideoPlayerProps;
  title: string;
  course: string;
  href: string;
  courseHref: string;
};

/** Which corner of the screen the miniplayer sits in. */
export type Corner = { side: "start" | "end"; edge: "top" | "bottom" };

type MiniPlayerState = {
  session: PlayerSession | null;
  /** In its place on the lesson's own page. */
  docked: boolean;
  /** Played and not finished: worth keeping when the person moves on. */
  active: boolean;
  /** The miniplayer was asked for, whether or not anything has played. */
  pinned: boolean;
  corner: Corner;
  dock: (session: PlayerSession) => void;
  /** The lesson's page is being left. */
  leave: () => void;
  pin: () => void;
  setActive: (active: boolean) => void;
  move: (corner: Corner) => void;
  close: () => void;
};

const closed = { session: null, docked: false, active: false, pinned: false };

export const useMiniPlayerStore = create<MiniPlayerState>()((set) => ({
  ...closed,
  corner: { side: "end", edge: "bottom" },
  dock: (session) =>
    set((state) => ({
      session,
      docked: true,
      pinned: false,
      active:
        state.active &&
        state.session?.player.lessonKey === session.player.lessonKey,
    })),
  leave: () =>
    set((state) => {
      if (!state.docked) return state;
      return state.active || state.pinned
        ? { docked: false, pinned: false }
        : closed;
    }),
  pin: () => set({ pinned: true }),
  setActive: (active) => set({ active }),
  move: (corner) => set({ corner }),
  close: () => set(closed),
}));
