"use client";

import type Lenis from "lenis";
import { useEffect } from "react";

/** The element an in-page link points to, if the click should scroll there. */
function hashTarget(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;

  const url = new URL(link.href);
  const here = window.location;
  if (url.origin !== here.origin || url.pathname !== here.pathname) return;
  const element = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  return element ? { element, url } : undefined;
}

/**
 * Smooth scrolling for the whole site. With a mouse or trackpad the wheel is
 * eased by Lenis (loaded when the browser is idle). Touch keeps the phone's own
 * momentum and only in-page links are animated. Off for reduced motion.
 * Renders nothing.
 */
export function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = window.matchMedia("(pointer: fine)");
    let lenis: Lenis | undefined;
    let run = 0;

    const stop = () => {
      run += 1;
      lenis?.destroy();
      lenis = undefined;
    };

    const start = async () => {
      stop();
      if (motion.matches || !mouse.matches) return;
      const current = run;
      try {
        const { default: Scroll } = await import("lenis");
        if (current !== run) return;
        lenis = new Scroll({
          autoRaf: true,
          autoToggle: true, // pauses while a drawer or the search locks the page
          stopInertiaOnNavigate: true,
          lerp: 0.12,
        });
      } catch {
        // Native scrolling works without it.
      }
    };

    // Capture phase: runs before next/link, which would jump straight there.
    const onClick = (event: MouseEvent) => {
      if (motion.matches) return;
      const target = hashTarget(event);
      if (!target) return;
      event.preventDefault();
      if (target.url.hash !== window.location.hash) {
        window.history.pushState(null, "", target.url);
      }
      // Two frames: a drawer closed by the same click has released the page.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (lenis) lenis.scrollTo(target.element, { force: true });
          else target.element.scrollIntoView({ behavior: "smooth" });
        }),
      );
    };

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void start())
      : window.setTimeout(() => void start(), 200);
    const onChange = () => void start();

    document.addEventListener("click", onClick, true);
    motion.addEventListener("change", onChange);
    mouse.addEventListener("change", onChange);

    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      document.removeEventListener("click", onClick, true);
      motion.removeEventListener("change", onChange);
      mouse.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return null;
}
