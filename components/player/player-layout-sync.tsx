import { useLayoutEffect } from "react";
import type { PlayerApi } from "./player-api";
import { patch } from "./player-runtime";

/**
 * Follows the player's width and full screen and keeps the runtime's `size`
 * and `small` right. Resizing renders nothing until the player crosses into
 * another size.
 *
 * Call it from the component that renders the frame, not from a child of it:
 * a layout effect runs before the frame's ref is attached to anything below
 * the component that owns it, and the width would never be measured.
 */
export function usePlayerLayoutSync(api: PlayerApi, mini: boolean) {
  const { frame, runtime } = api;

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node) return;
    let width = node.getBoundingClientRect().width;

    const apply = () => {
      // In full screen it is the full player again, wherever it came from.
      const small = mini && !runtime.getState().fullscreen;
      const size = small
        ? "mini"
        : width < 560
          ? "compact"
          : width < 760
            ? "medium"
            : "wide";
      patch(runtime, { small, size });
    };
    const onFullscreen = () => {
      patch(runtime, {
        fullscreen: document.fullscreenElement === frame.current,
      });
      apply();
    };

    apply();
    const observer = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      apply();
    });
    observer.observe(node);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [frame, runtime, mini]);
}
