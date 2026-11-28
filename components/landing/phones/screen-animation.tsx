"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * In the mobile deck a later card slides over an earlier one, which still counts
 * as on screen. True once the next card reaches the middle of this phone.
 */
function isCovered(element: HTMLElement) {
  const next = element.closest("li")?.nextElementSibling;
  if (!next) return false;

  const own = element.getBoundingClientRect();
  const over = next.getBoundingClientRect();
  // Side by side on desktop, so nothing overlaps there.
  const overlaps = over.left < own.right && over.right > own.left;

  return overlaps && over.top < own.top + own.height / 2;
}

/** Each scene is its own chunk and brings GSAP with it. */
const scenes = {
  chat: () => import("./scenes/chat"),
  player: () => import("./scenes/player"),
  question: () => import("./scenes/question"),
  scan: () => import("./scenes/scan"),
  step: () => import("./scenes/step"),
  support: () => import("./scenes/support"),
};

type Props = {
  scene: keyof typeof scenes;
  children: ReactNode;
};

/**
 * Animates the mockup inside it: a phone screen or the course video. Nothing is
 * downloaded until it is near the viewport, it only plays while on screen and
 * uncovered, and it stays still for people who ask for reduced motion.
 */
export function ScreenAnimation({ scene, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    // A card's window is what cuts a phone off, so watch and measure that.
    const crop = node.closest<HTMLElement>(".phone-crop") ?? node;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let context: { revert: () => void } | undefined;
    let timeline: gsap.core.Timeline | undefined;
    let near = false;
    let visible = false;
    let width = 0;
    let run = 0;

    const sync = () => timeline?.paused(!visible || isCovered(crop));

    const stop = () => {
      run += 1;
      context?.revert();
      context = timeline = undefined;
    };

    const build = async () => {
      stop();
      if (!near || motion.matches) return;
      const current = run;
      try {
        const [{ createScene }, { gsap }] = await Promise.all([
          scenes[scene](),
          import("gsap"),
          document.fonts.ready, // positions are measured from the text
        ]);
        if (current !== run) return;
        context = gsap.context(() => {
          timeline = createScene(node);
        });
        sync();
      } catch {
        // The still screen is complete on its own.
      }
    };

    const nearby = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near = true;
        nearby.disconnect();
        void build();
      },
      { rootMargin: "600px 0px" },
    );
    const onScreen = new IntersectionObserver(
      (entries) => {
        // Several changes can arrive at once; only the latest still holds.
        visible = entries[entries.length - 1].intersectionRatio >= 0.5;
        sync();
      },
      { threshold: [0, 0.5] },
    );
    // A new width re-wraps the text, so the scene has to be measured again.
    const resize = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (width && next !== width) void build();
      width = next;
    });
    const onMotionChange = () => void build();
    // Covering happens while scrolling, which the observers do not report.
    const onScroll = () => {
      if (visible) sync();
    };

    nearby.observe(crop);
    onScreen.observe(crop);
    resize.observe(crop);
    motion.addEventListener("change", onMotionChange);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      nearby.disconnect();
      onScreen.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", onMotionChange);
      window.removeEventListener("scroll", onScroll);
      stop();
    };
  }, [scene]);

  return (
    <div ref={ref} className="flex min-w-0 justify-center">
      {children}
    </div>
  );
}
