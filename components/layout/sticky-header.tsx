"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Keeps the header at the top of the screen. At the top of the page it sits in
 * the normal flow and scrolls away; once it is fully out of view it drops back
 * in and stays. At the very top it returns to the flow, where both positions
 * are the same, so nothing jumps. Motion lives in globals.css.
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  const pageTop = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = header.current;
    const top = pageTop.current;
    if (!node || !top) return;

    // Observers instead of a scroll listener: nothing runs while scrolling.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === top) {
          if (entry.isIntersecting) delete node.dataset.stuck;
        } else if (entry.isIntersecting) {
          // Almost back at the top: the shadow starts fading before the hand-off.
          node.dataset.nearTop = "";
        } else {
          delete node.dataset.nearTop;
          node.dataset.stuck = "";
        }
      }
    });
    observer.observe(top);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* One pixel at the very top of the page. */}
      <span
        ref={pageTop}
        aria-hidden
        className="pointer-events-none absolute top-0 h-px w-px"
      />
      {/* Holds the header's place, so nothing shifts when the bar leaves the flow. */}
      <header ref={header} className="site-header h-(--header-height)">
        <div className="site-header-bar border-b border-border bg-background">
          {children}
        </div>
      </header>
    </>
  );
}
