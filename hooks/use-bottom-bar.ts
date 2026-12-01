import { useLayoutEffect, useRef } from "react";

/**
 * For a bar fixed to the bottom of a page: tells floating things (the
 * miniplayer) how tall it is, as --bottom-bar, while it is on screen.
 */
export function useBottomBar<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() =>
      root.setProperty("--bottom-bar", `${element.offsetHeight}px`),
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.removeProperty("--bottom-bar");
    };
  }, []);

  return ref;
}
