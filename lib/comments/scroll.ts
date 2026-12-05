/** Smooth scrolling, unless the person asked for less motion. */
export function scrollToElement(element: Element, block: ScrollLogicalPosition) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ block, behavior: still ? "auto" : "smooth" });
}
