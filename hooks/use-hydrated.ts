import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** False during the server render and hydration, true afterwards. */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
