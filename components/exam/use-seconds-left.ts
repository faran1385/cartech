"use client";

import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  // Counted against the clock, so a slow background tab cannot stretch the time.
  const timer = window.setInterval(notify, 250);
  return () => window.clearInterval(timer);
}

/**
 * Whole seconds until `deadline` (epoch milliseconds), down to 0. null on the
 * server and while there is no deadline.
 */
export function useSecondsLeft(deadline: number | null) {
  return useSyncExternalStore(
    subscribe,
    () =>
      deadline === null
        ? null
        : Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
    () => null,
  );
}
