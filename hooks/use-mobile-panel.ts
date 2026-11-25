"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect } from "react";
import { useUiStore, type MobilePanel } from "@/stores/ui";

/** Open state of one mobile header panel. It closes on navigation and on desktop widths. */
export function useMobilePanel(name: MobilePanel) {
  const pathname = usePathname();
  const open = useUiStore((state) => state.panel === name);
  const openPanel = useUiStore((state) => state.openPanel);
  const closePanel = useUiStore((state) => state.closePanel);
  const show = useCallback(() => openPanel(name), [openPanel, name]);

  useEffect(() => {
    closePanel();
  }, [pathname, closePanel]);

  // A panel left open while the window grows would keep the desktop page locked.
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (desktop.matches) closePanel();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [open, closePanel]);

  return { open, show, close: closePanel };
}
