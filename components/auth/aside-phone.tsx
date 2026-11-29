"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Wait for a resize to finish before measuring the screens again. */
const RESIZE_PAUSE = 200;

/**
 * The side panel's phone. Motion is in aside-phone-motion.ts, which brings GSAP
 * and the screen scenes with it, so it is only downloaded where the panel shows
 * (not on narrow screens). Without JavaScript, or with reduced motion, the first
 * screen simply sits there.
 */
export function AsidePhone({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let run = 0;
    let size = "";
    let timer = 0;
    // The phone springs in once; a rebuild (new size) goes straight to the loop.
    let entered = false;

    const clear = () => {
      run += 1;
      stop?.();
      stop = undefined;
    };

    const build = async () => {
      clear();
      if (!size || motion.matches) return;
      const current = run;
      try {
        const [{ startAsidePhone }] = await Promise.all([
          import("./aside-phone-motion"),
          document.fonts.ready, // positions are measured from the text
        ]);
        if (current !== run) return;
        stop = startAsidePhone(stage, { enter: !entered });
        entered = true;
      } catch {
        // Show the still phone if the animation cannot load.
        const phone = stage.querySelector<HTMLElement>("[data-aside-phone]");
        if (phone) phone.dataset.ready = "";
      }
    };

    // A hidden panel has no size. The scenes measure the space the phone has,
    // so a new size means starting over.
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const next = width ? `${Math.round(width)}x${Math.round(height)}` : "";
      if (next === size) return;
      const first = !size;
      size = next;
      window.clearTimeout(timer);
      if (!next) clear();
      else if (first) void build();
      else timer = window.setTimeout(() => void build(), RESIZE_PAUSE);
    });
    const onMotionChange = () => void build();

    resize.observe(stage);
    motion.addEventListener("change", onMotionChange);

    return () => {
      resize.disconnect();
      window.clearTimeout(timer);
      motion.removeEventListener("change", onMotionChange);
      clear();
    };
  }, []);

  return (
    // .phone-crop: the box that cuts the phone off, which the scenes measure.
    // The top padding is the room the springy entrance overshoots into. The
    // scenes keep their content above where the fade starts (--crop-fade).
    <div
      ref={ref}
      className="phone-crop phone-fade flex min-h-0 flex-1 items-start justify-center overflow-hidden pt-12 [--crop-fade:84%]"
    >
      <div data-aside-phone className="intro-phone flex-none">
        {children}
      </div>
    </div>
  );
}
