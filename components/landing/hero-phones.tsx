"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** The phone that starts in front. */
  front: ReactNode;
  back: ReactNode;
};

/**
 * The two hero phones. Motion is in hero-phones-motion.ts, which brings GSAP and
 * the screen scenes with it, so it is downloaded after the page is up. Without
 * JavaScript, or with reduced motion, the finished screens simply sit there.
 */
export function HeroPhones({ front, back }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let run = 0;
    let width = 0;
    // The phones rise in once; a rebuild (new width) goes straight to the loop.
    let entered = false;

    const clear = () => {
      run += 1;
      stop?.();
      stop = undefined;
    };

    const build = async () => {
      clear();
      if (motion.matches) return;
      const current = run;
      try {
        const [{ startHeroPhones }] = await Promise.all([
          import("./hero-phones-motion"),
          document.fonts.ready, // positions are measured from the text
        ]);
        if (current !== run) return;
        stop = startHeroPhones(stage, { enter: !entered });
        entered = true;
      } catch {
        // Show the still phones if the animation cannot load.
        for (const phone of stage.querySelectorAll<HTMLElement>(
          "[data-hero-phone]",
        )) {
          phone.dataset.ready = "";
        }
      }
    };

    // A new width changes the zoom and the positions, so measure again.
    const resize = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (width && next !== width) void build();
      width = next;
    });
    const onMotionChange = () => void build();

    void build();
    resize.observe(stage);
    motion.addEventListener("change", onMotionChange);

    return () => {
      resize.disconnect();
      motion.removeEventListener("change", onMotionChange);
      clear();
    };
  }, []);

  return (
    // .phone-crop: the box that cuts the phones off, which the scenes measure.
    <div
      ref={ref}
      className="phone-crop flex h-full items-start justify-center overflow-hidden pt-6 [--crop-fade:70%] md:pt-14"
    >
      <div
        data-hero-phone
        className="hero-phone relative z-[2] -me-6 flex-none md:-me-9"
      >
        {front}
      </div>
      <div
        data-hero-phone
        className="hero-phone relative z-[1] mt-9 flex-none md:mt-[72px]"
      >
        {back}
      </div>
    </div>
  );
}
