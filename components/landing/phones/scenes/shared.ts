/* Measuring and motion shared by the screens that play a conversation. */

/** Room kept under the newest content on desktop, in px. */
const BOTTOM_GAP = 12;

/**
 * How much smaller or larger the screen is drawn than it is laid out (the hero
 * phones are zoomed down on mobile). Measured sizes are divided by this before
 * they are used as movement inside the screen.
 */
export function zoomOf(element: HTMLElement) {
  return element.getBoundingClientRect().width / element.offsetWidth || 1;
}

/**
 * How many px of `element` can be seen, in the screen's own px. The card cuts
 * the phone off, and on small screens and in the auth panel it also fades
 * towards that edge (--crop-fade in globals.css).
 */
export function visibleRoom(root: HTMLElement, element: HTMLElement) {
  const crop = root.closest<HTMLElement>(".phone-crop")!;
  const style = getComputedStyle(crop);
  const faded = style.maskImage !== "none";
  const fadeStart = parseFloat(style.getPropertyValue("--crop-fade")) || 66;
  const bottom = faded
    ? (crop.clientHeight * fadeStart) / 100
    : crop.clientHeight - BOTTOM_GAP;

  const above =
    element.getBoundingClientRect().top - crop.getBoundingClientRect().top;

  return (bottom - above) / zoomOf(element);
}

/** Transform origins for a message growing out of its speaker's corner. */
export function bubbleCorners(root: HTMLElement) {
  const left = "0% 100%";
  const right = "100% 100%";
  const rtl = getComputedStyle(root).direction === "rtl";

  return rtl ? { them: right, you: left } : { them: left, you: right };
}

/** Shows the typing indicator, bounces its dots and hides it again. */
export function playTyping(timeline: gsap.core.Timeline, typing: HTMLElement) {
  timeline
    .to(typing, { autoAlpha: 1, duration: 0.2 }, "<0.15")
    .to(
      typing.children,
      {
        y: -4,
        opacity: 1,
        duration: 0.26,
        ease: "sine.inOut",
        stagger: { each: 0.13, repeat: 3, yoyo: true },
      },
      "<",
    )
    .to(typing, { autoAlpha: 0, duration: 0.15 });
}
