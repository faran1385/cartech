import { createContext, useContext } from "react";
import { useStore } from "zustand";
import type { Locale } from "@/lib/i18n/config";
import type { WatchContent } from "@/lib/i18n/server";
import type { LessonVideo } from "@/types/watch";
import type { PlayerApi } from "./player-api";
import type { RuntimeState } from "./player-runtime";

/** What stays the same for the life of a video. */
export type PlayerConfig = {
  locale: Locale;
  text: WatchContent["player"];
  video: LessonVideo;
  /** The languages the subtitles come in. */
  langs: Locale[];
};

export const PlayerApiContext = createContext<PlayerApi | null>(null);
export const PlayerConfigContext = createContext<PlayerConfig | null>(null);

export function usePlayerApi() {
  const api = useContext(PlayerApiContext);
  if (!api) throw new Error("Used outside the video player");
  return api;
}

export function usePlayerConfig() {
  const config = useContext(PlayerConfigContext);
  if (!config) throw new Error("Used outside the video player");
  return config;
}

/** Re-renders only when what `selector` picks changes. */
export function useRuntime<T>(selector: (state: RuntimeState) => T): T {
  return useStore(usePlayerApi().runtime, selector);
}
