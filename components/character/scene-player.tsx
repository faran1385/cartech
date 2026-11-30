"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { FLOOR } from "./math";

/** How to load a scene. Define it outside any component. */
export type SceneSource = {
  /** The looping story. Brings GSAP with it. */
  animate: () => Promise<(svg: Element) => gsap.core.Timeline>;
  /** The one picture for people who ask for less motion. */
  still: () => Promise<(svg: Element) => void>;
};

type Props = { source: SceneSource; children: ReactNode };

/**
 * The stage a character scene plays on. Nothing loads until it is on screen,
 * so a scene in a closed tab costs nothing; it pauses when it leaves again.
 */
export function ScenePlayer({ source, children }: Props) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timeline: gsap.core.Timeline | undefined;
    let visible = false;
    let started = false;
    let run = 0;
    const sync = () => timeline?.paused(!visible);
    const stop = () => {
      run += 1;
      timeline?.kill();
      timeline = undefined;
    };

    const build = async () => {
      stop();
      const current = run;
      if (!motion.matches) {
        try {
          const create = await source.animate();
          if (current !== run) return;
          timeline = create(svg);
          svg.dataset.ready = "";
          sync();
          return;
        } catch {
          // Without the animation, the still picture will do.
        }
      }
      try {
        const draw = await source.still();
        if (current !== run) return;
        draw(svg);
      } catch {}
      if (current === run) svg.dataset.ready = "";
    };
    const rebuild = () => {
      if (started) void build();
    };

    const onScreen = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible && !started) {
          started = true;
          void build();
        } else sync();
      },
      { threshold: 0.25 },
    );
    onScreen.observe(svg);
    motion.addEventListener("change", rebuild);

    return () => {
      onScreen.disconnect();
      motion.removeEventListener("change", rebuild);
      stop();
      delete svg.dataset.ready;
    };
  }, [source]);

  return (
    <svg
      ref={ref}
      viewBox="0 10 480 200"
      preserveAspectRatio="xMidYMid slice"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className="stage-fade aspect-[9/5] w-full opacity-0 transition-opacity data-ready:opacity-100 md:aspect-[12/5]"
    >
      <path d={`M0 ${FLOOR + 3}H480`} className="stroke-border" />
      {children}
    </svg>
  );
}
