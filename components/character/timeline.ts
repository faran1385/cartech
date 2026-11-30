/* The moves every story is built from. GSAP's power1 is a true parabola. */
import { gsap } from "gsap";
import { stance, type BasePose } from "./pose";

/** Length of one walking step on the floor. */
export const STRIDE = 32;
/** How far a walk of this many steps goes: the first and last are half. */
export const distance = (steps: number) => (steps - 1) * STRIDE;

type Ease = gsap.TweenVars["ease"];

/** One step of a walk, for whatever travels along with it. */
export type Stride = {
  at: number;
  pace: number;
  /** Where the body is when the step ends. */
  next: number;
  ease: Ease;
  first: boolean;
  last: boolean;
};

/** A looping timeline that changes a pose and redraws it. */
export function createStory<P extends BasePose>(
  pose: P,
  draw: (pose: P) => void,
) {
  const timeline = gsap.timeline({
    repeat: -1,
    repeatDelay: 0.4,
    defaults: { ease: "sine.inOut" },
    onUpdate: () => draw(pose),
  });

  const to = (
    at: number,
    duration: number,
    values: Partial<P>,
    ease?: Ease,
  ) => {
    timeline.to(pose, { ...values, duration, ...(ease ? { ease } : {}) }, at);
  };
  /** The same, for the character's own fields. */
  const move = (
    at: number,
    duration: number,
    values: Partial<BasePose>,
    ease?: Ease,
  ) => to(at, duration, values as Partial<P>, ease);

  const blink = (at: number) => {
    move(at, 0.06, { eyeOpen: 0 }, "power1.in");
    move(at + 0.08, 0.09, { eyeOpen: 1 }, "power1.out");
  };

  /** One foot picks up, travels and lands: up and down under gravity. */
  const step = (
    at: number,
    duration: number,
    foot: "left" | "right",
    target: { x: number; z: number },
    yaw: number,
    height: number,
    ease: Ease = "sine.inOut",
  ) => {
    move(
      at,
      duration,
      {
        [`${foot}X`]: target.x,
        [`${foot}Z`]: target.z,
        [`${foot}Yaw`]: yaw,
      },
      ease,
    );
    move(at, duration / 2, { [`${foot}Y`]: height }, "power1.out");
    move(at + duration / 2, duration / 2, { [`${foot}Y`]: 0 }, "power1.in");
  };

  /**
   * Walks right from one place to another. The first and last steps are half
   * length, so he speeds up and slows down; a planted foot never slides.
   */
  const walk = (
    at: number,
    from: number,
    steps: number,
    pace: number,
    along?: (stride: Stride) => void,
  ) => {
    let x = from;
    for (let i = 0; i < steps; i += 1) {
      const start = at + i * pace;
      const first = i === 0;
      const last = i === steps - 1;
      const next = x + (first || last ? STRIDE / 2 : STRIDE);
      const foot = i % 2 ? "left" : "right";
      const side = i % 2 ? -1 : 1;
      const ease = first ? "power1.in" : last ? "power1.out" : "none";

      move(start, pace, { x: next }, ease);
      along?.({ at: start, pace, next, ease, first, last });
      step(
        start,
        pace,
        foot,
        stance(last ? next : next + STRIDE / 2, 90, side),
        90,
        last ? 6 : 10,
        "sine.inOut",
      );
      // Hips are lowest when both feet are down, highest passing over one.
      move(start, pace / 2, { y: 1 }, "sine.out");
      move(start + pace / 2, pace / 2, { y: last ? 0 : -2.5 }, "sine.in");
      move(start, pace, { swing: last ? 0 : side });
      x = next;
    }
    return at + steps * pace;
  };

  /** Draws the first frame, and starts the first pass this far in. */
  const play = (skip = 0) => {
    draw(pose);
    return timeline.seek(skip, false);
  };

  return { timeline, to, blink, step, walk, play };
}
