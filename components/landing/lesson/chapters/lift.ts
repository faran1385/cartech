import { SHOTS } from "../geometry";
import { chapter, look, raise } from "../moves";
import type { Stage } from "../stage";

/** When each push on the handle lands, and how high it gets the car. */
const PUMPS = [
  { at: 1.25, lift: 0.34 },
  { at: 1.95, lift: 0.67 },
  { at: 2.65, lift: 1 },
];

/**
 * "Lift the car": the jack slides under, three pushes tip the car up, and the
 * camera moves in on the wheel.
 */
export function liftCar(stage: Stage) {
  const timeline = chapter();

  // Not rendered early: until play is pressed the picture stays in view.
  timeline.fromTo(
    stage.veil,
    { autoAlpha: 1 },
    { autoAlpha: 0, duration: 0.35, ease: "none", immediateRender: false },
    0,
  );
  look(timeline, stage, SHOTS.jacking, 0.15, 1.1);
  timeline.fromTo(
    stage.jack,
    { autoAlpha: 0, x: 150 },
    {
      autoAlpha: 1,
      x: 0,
      duration: 0.6,
      ease: "back.out(1.15)",
      immediateRender: false,
    },
    0.3,
  );

  PUMPS.forEach(({ at, lift }) => {
    timeline
      // The handle draws up, then drives down.
      .to(
        stage.jackHandle,
        { rotation: -42, duration: 0.3, ease: "power2.out" },
        at - 0.42,
      )
      .to(
        stage.jackHandle,
        { rotation: 8, duration: 0.18, ease: "power3.in" },
        at - 0.1,
      );
    raise(timeline, stage, lift, at, 0.42, "back.out(2.4)");
    timeline
      .fromTo(
        stage.rise,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: -4,
          duration: 0.2,
          ease: "power2.out",
          immediateRender: false,
        },
        at,
      )
      .to(
        stage.rise,
        { autoAlpha: 0, y: -22, duration: 0.28, ease: "power1.in" },
        at + 0.2,
      );
  });

  timeline.to(
    stage.jackHandle,
    { rotation: -12, duration: 0.4, ease: "back.out(2)" },
    3,
  );
  look(timeline, stage, SHOTS.wheel, 3.35, 1.15);

  return timeline;
}
