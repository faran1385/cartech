import { useEffect, useRef } from "react";
import type { Range } from "@/lib/player/ranges";
import { usePlayerStore } from "@/stores/player";

/** How often progress is written while the video plays. */
const SAVE_EVERY_MS = 5000;

/**
 * Notes which stretches of the video are actually played and saves them, with
 * the place to resume, from time to time and whenever the person leaves.
 * Jumping ahead does not count the part that was skipped.
 */
export function useProgress(key: string) {
  const state = useRef({
    /** Time of the previous report while playing; null after a jump. */
    last: null as number | null,
    pending: [] as Range[],
    position: 0,
    changed: false,
    savedAt: 0,
  });
  const controls = useRef<ReturnType<typeof create> | null>(null);

  function create() {
    function save() {
      const data = state.current;
      if (!data.changed) return;
      usePlayerStore.getState().saveProgress(key, data.position, data.pending);
      data.pending = [];
      data.changed = false;
      data.savedAt = Date.now();
    }

    return {
      save,
      /** Playback is at `time`, moving at `rate`. */
      played(time: number, rate: number) {
        const data = state.current;
        const { last } = data;
        // A larger step than playback can make between reports is a jump.
        if (last !== null && time > last && time - last <= 1.5 * rate + 0.5) {
          const previous = data.pending[data.pending.length - 1];
          if (previous && previous[1] === last) previous[1] = time;
          else data.pending.push([last, time]);
        }
        data.last = time;
        data.position = time;
        data.changed = true;
        if (Date.now() - data.savedAt > SAVE_EVERY_MS) save();
      },
      /** Moved to `time` without playing what is in between. */
      jumped(time: number) {
        state.current.last = null;
        state.current.position = time;
        state.current.changed = true;
      },
    };
  }

  useEffect(() => {
    const progress = create();
    controls.current = progress;
    const leave = () => progress.save();
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", leave);
      progress.save();
    };
    // create() only closes over the refs and the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return controls;
}
