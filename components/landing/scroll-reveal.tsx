"use client";

import { useEffect } from "react";

/** Between cards that come into view together. */
const STAGGER_MS = 70;

/**
 * Fades in every [data-reveal] element on the page, once, as it scrolls into
 * view. Whatever is already on screen (or above it) is left alone, and so is
 * everything for reduced motion. Renders nothing.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    ).filter(
      (element) => element.getBoundingClientRect().top > window.innerHeight,
    );

    /** Back to a plain element, with nothing of ours left on it. */
    const reset = (element: HTMLElement) => {
      element.dataset.reveal = "";
      element.style.removeProperty("--reveal-delay");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const element = entry.target as HTMLElement;
            observer.unobserve(element);
            element.style.setProperty(
              "--reveal-delay",
              `${index * STAGGER_MS}ms`,
            );
            element.dataset.reveal = "shown";
            element.addEventListener("transitionend", function done(event) {
              if (event.target !== element) return;
              if (event.propertyName !== "opacity") return;
              element.removeEventListener("transitionend", done);
              reset(element);
            });
          });
      },
      // Starts about a quarter of the way up the screen, where it is being
      // looked at, so the fade is not over before anyone sees it.
      { rootMargin: "0px 0px -24% 0px" },
    );

    for (const element of elements) {
      element.dataset.reveal = "pending";
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      elements.forEach(reset);
    };
  }, []);

  return null;
}
