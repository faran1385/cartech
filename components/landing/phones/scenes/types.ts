/**
 * Builds the looping timeline for one phone screen, paused. It only moves
 * elements that are already in the markup, so the screen without JavaScript is
 * the finished picture.
 */
export type CreateScene = (root: HTMLElement) => gsap.core.Timeline;
