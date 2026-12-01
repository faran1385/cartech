import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale } from "@/lib/i18n/config";
import { mergeRanges, type Range } from "@/lib/player/ranges";

/** What this browser knows about one lesson. */
export type LessonRecord = {
  /** Where to resume, in seconds. */
  position: number;
  watched: Range[];
};

/** Sizes of the subtitles: small, medium, large. */
export type CaptionSize = 0 | 1 | 2;

type Preferences = {
  volume: number;
  muted: boolean;
  rate: number;
  captionsOn: boolean;
  /** null follows the language of the page. */
  captionLang: Locale | null;
  captionSize: CaptionSize;
  /** Picture height; null picks the largest. */
  quality: number | null;
};

type PlayerState = Preferences & {
  /** By lesson key, "course-slug/lesson-id". */
  lessons: Record<string, LessonRecord | undefined>;
  set: (preferences: Partial<Preferences>) => void;
  saveProgress: (key: string, position: number, watched: Range[]) => void;
};

/** Preferences and progress, kept between visits. */
export const usePlayerStore = create<PlayerState>()(
  persist(
    (set) => ({
      volume: 1,
      muted: false,
      rate: 1,
      captionsOn: true,
      captionLang: null,
      captionSize: 1,
      quality: null,
      lessons: {},
      set: (preferences) => set(preferences),
      saveProgress: (key, position, watched) =>
        set((state) => ({
          lessons: {
            ...state.lessons,
            [key]: {
              position,
              watched: mergeRanges([
                ...(state.lessons[key]?.watched ?? []),
                ...watched,
              ]),
            },
          },
        })),
    }),
    {
      name: "cartech-player",
      // Loaded after hydration, so server and client first render the same.
      skipHydration: true,
    },
  ),
);
