import { gsap } from "gsap";
import { removeCaliper } from "./chapters/caliper";
import { liftCar } from "./chapters/lift";
import { swapPads } from "./chapters/pads";
import { refit } from "./chapters/refit";
import { takeOffWheel } from "./chapters/wheel";
import { createStage, prepare } from "./stage";

/**
 * Builds one pass of the whole lesson as a continuous shot: each chapter picks
 * up where the last one left the car. It starts and ends behind a veil, so it
 * can loop. `chapters` says when each one begins and how long it runs.
 */
export function createLesson(root: Element) {
  const stage = createStage(root);
  prepare(stage);

  const timeline = gsap.timeline();
  const chapters = [liftCar, takeOffWheel, removeCaliper, swapPads, refit].map(
    (build) => {
      const part = build(stage);
      const start = timeline.duration();
      timeline.add(part, start);
      return { start, duration: part.duration() };
    },
  );

  return { timeline, chapters };
}
