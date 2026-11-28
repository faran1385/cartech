"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Keeps the header at the top of the screen. At the top of the page it sits in
 * the normal flow and scrolls away; once it is fully out of view it drops back
 * in and stays. It returns to the flow only when the page is exactly at the top,
 * where both positions are the same, so nothing jumps. Motion lives in globals.css.
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = header.current;
    if (!node) return;

    // Fires when the header's place leaves or re-enters the screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        // Almost back at the top: the shadow starts fading before the hand-off.
        node.dataset.nearTop = "";
      } else {
        delete node.dataset.nearTop;
        node.dataset.stuck = "";
      }
    });
    observer.observe(node);

    // A scroll listener, because the hand-off has to happen at exactly 0. One
    // pixel early (smooth scrolling lingers there) and the header visibly jumps.
    const onScroll = () => {
      if (window.scrollY <= 0) delete node.dataset.stuck;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    // Holds the header's place, so nothing shifts when the bar leaves the flow.
    <header ref={header} className="site-header h-(--header-height)">
      <div className="site-header-bar border-b border-border bg-background">
        {children}
      </div>
    </header>
  );
}
