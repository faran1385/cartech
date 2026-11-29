"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Keeps a page in the light theme whatever the visitor chose on the site (see
 * data-light-only in globals.css). The attribute is in the server's HTML, so
 * dark never flashes. Next keeps left pages in the document, so it is removed
 * again when this one is hidden.
 */
export function LightOnly({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    node?.setAttribute("data-light-only", "");
    return () => node?.removeAttribute("data-light-only");
  }, []);

  return (
    <div ref={ref} data-light-only="" className="contents">
      {children}
    </div>
  );
}
