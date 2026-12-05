import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 768px)";

function subscribe(notify: () => void) {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", notify);
  return () => list.removeEventListener("change", notify);
}

/** Whether the window is as wide as a tablet, followed as it changes. */
export function useDesktop() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
