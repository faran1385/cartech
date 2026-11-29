import { useSyncExternalStore } from "react";
import { useCartStore } from "@/stores/cart";

const subscribe = (onChange: () => void) =>
  useCartStore.persist.onFinishHydration(onChange);

/**
 * True once the saved basket has been loaded (see <StoreHydrator />). Until
 * then an empty list means "not read yet", not "empty basket".
 */
export function useCartReady() {
  return useSyncExternalStore(
    subscribe,
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}
