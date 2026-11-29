/**
 * Builds the looping timeline for one phone screen, paused. It only moves
 * elements that are already in the markup, so the screen without JavaScript is
 * the finished picture. Scenes the hero or the auth panel use also label where
 * their clearing starts ("outro"), with the finished result still on screen.
 */
export type CreateScene = (root: HTMLElement) => gsap.core.Timeline;
