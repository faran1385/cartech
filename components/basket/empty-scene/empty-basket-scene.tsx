"use client";

import { useEffect, useRef } from "react";
import { SceneDrawing } from "./scene-drawing";

/**
 * The animation above "Your basket is empty". The code that moves it, and GSAP,
 * load only when it is shown. It plays while on screen; people who ask for
 * reduced motion, or whose script fails to load, get the still shrug.
 */
export function EmptyBasketScene() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timeline: gsap.core.Timeline | undefined;
    let visible = false;
    let run = 0;

    const sync = () => timeline?.paused(!visible);
    const stop = () => {
      run += 1;
      timeline?.kill();
      timeline = undefined;
    };
    const still = async (current: number) => {
      const [{ createRig }, { shrugPose }] = await Promise.all([
        import("./rig"),
        import("./pose"),
      ]);
      if (current === run) createRig(svg)(shrugPose());
    };

    const build = async () => {
      stop();
      const current = run;
      if (!motion.matches) {
        try {
          const { createScene } = await import("./scene");
          if (current !== run) return;
          timeline = createScene(svg);
          svg.dataset.ready = "";
          sync();
          return;
        } catch {
          // Fall through to the still picture.
        }
      }
      await still(current).catch(() => {});
      if (current === run) svg.dataset.ready = "";
    };

    const onScreen = new IntersectionObserver(
      (entries) => {
        // Several changes can arrive at once; only the latest still holds.
        visible = entries[entries.length - 1].isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    onScreen.observe(svg);
    motion.addEventListener("change", build);
    void build();

    return () => {
      onScreen.disconnect();
      motion.removeEventListener("change", build);
      stop();
      delete svg.dataset.ready;
    };
  }, []);

  return (
    // The space is held from the start, so nothing moves when it arrives.
    // A story with a direction: it plays the same way in every language.
    <SceneDrawing
      ref={ref}
      className="stage-fade aspect-[9/5] w-full opacity-0 transition-opacity data-ready:opacity-100 md:aspect-[12/5]"
    />
  );
}
