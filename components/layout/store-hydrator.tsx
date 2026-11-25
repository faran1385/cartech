"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart";

/** Loads persisted stores (basket) from localStorage after hydration. Renders nothing. */
export function StoreHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);

  return null;
}
