import { BOLTS, BOLT_SLOTS, SHOTS, hose, onScreen } from "../geometry";
import { AT_ONCE, chapter, collect, flash, look } from "../moves";
import type { Stage } from "../stage";

/** Each stroke of the ratchet: when it starts and how long it pulls. */
const STROKES = [
  [
    { at: 1.2, pull: 0.2 },
    { at: 1.56, pull: 0.17 },
    { at: 1.86, pull: 0.14 },
  ],
  [
    { at: 2.62, pull: 0.15 },
    { at: 2.88, pull: 0.13 },
  ],
];
/** When each bolt has turned far enough to spin out by hand. */
const FREE = [2.02, 3.03];
const SPIN = 0.18;
/** The pendulum: each swing of the hanging caliper and how long it takes. */
const SWINGS = [
  { angle: -9, duration: 0.42 },
  { angle: 5, duration: 0.38 },
  { angle: -2, duration: 0.34 },
  { angle: 0, duration: 0.3 },
];

/**
 * "Remove the caliper": two bolts come out with a ratchet, the caliper is
 * pried off and left swinging from a hook, and the old pad shows underneath.
 */
export function removeCaliper(stage: Stage) {
  const { ratchet, lever, bolts, swing, caliper } = stage;
  const timeline = chapter();

  timeline.to(
    stage.done,
    { autoAlpha: 0, scale: 0, duration: 0.25, ease: "back.in(2)" },
    0.1,
  );
  look(timeline, stage, SHOTS.caliper, 0.1, 1);
  timeline.to(
    stage.boltTray.slots,
    { autoAlpha: 1, scale: 1, ease: "back.out(2.5)", stagger: 0.08 },
    0.5,
  );

  // The ratchet comes in to the first bolt.
  timeline.fromTo(
    ratchet,
    { autoAlpha: 0, x: 290, y: 150 },
    {
      autoAlpha: 1,
      x: BOLTS[0].x,
      y: BOLTS[0].y,
      duration: 0.6,
      ease: "back.out(1.2)",
      immediateRender: false,
    },
    0.55,
  );

  STROKES.forEach((strokes, bolt) => {
    strokes.forEach(({ at, pull }, stroke) => {
      timeline
        // Pull: the handle and the bolt turn together.
        .to(lever, { rotation: -12, duration: pull, ease: "power2.inOut" }, at)
        .to(
          bolts[bolt],
          {
            rotation: -45 * (stroke + 1),
            duration: pull,
            ease: "power2.inOut",
          },
          at,
        )
        // Ratchet back: only the handle moves.
        .to(
          lever,
          { rotation: 36, duration: 0.11, ease: "power1.inOut" },
          at + pull + 0.02,
        );
    });

    const free = FREE[bolt];
    timeline
      .to(
        bolts[bolt],
        {
          rotation: "-=360",
          scale: 1.45,
          duration: SPIN,
          ease: "power2.in",
        },
        free,
      )
      .to(bolts[bolt], { autoAlpha: 0, ...AT_ONCE }, free + SPIN);
    flash(timeline, stage, free + SPIN, BOLTS[bolt]);
    collect(
      timeline,
      stage.boltTray,
      bolt,
      free + SPIN,
      onScreen(BOLTS[bolt], SHOTS.caliper),
      BOLT_SLOTS[bolt],
      SHOTS.caliper.scale * 1.25,
    );
  });

  // Across to the second bolt, then away.
  timeline
    .to(
      ratchet,
      { x: BOLTS[1].x, duration: 0.34, ease: "sine.inOut" },
      FREE[0] + 0.22,
    )
    .to(
      ratchet,
      { y: BOLTS[1].y, duration: 0.34, ease: "power3.inOut" },
      FREE[0] + 0.22,
    )
    .to(
      ratchet,
      { x: 290, y: 150, duration: 0.45, ease: "power3.in" },
      FREE[1] + 0.2,
    )
    .to(ratchet, { autoAlpha: 0, ...AT_ONCE }, FREE[1] + 0.66);

  // A hook drops in, ready.
  timeline.fromTo(
    stage.hook,
    { autoAlpha: 1, y: -90 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.55,
      ease: "back.out(1.3)",
      immediateRender: false,
    },
    3.05,
  );

  // Pried loose: it rocks, gives, and comes off.
  timeline
    .to(swing, { rotation: -5, duration: 0.12, ease: "sine.inOut" }, 3.5)
    .to(swing, { rotation: 4, duration: 0.12, ease: "sine.inOut" }, 3.62)
    .to(swing, { rotation: 0, duration: 0.1, ease: "sine.inOut" }, 3.74)
    .to(caliper, { x: -3, duration: 0.14, ease: "power2.out" }, 3.82)
    .to(caliper, { x: 28, duration: 0.5, ease: "power2.inOut" }, 3.96)
    .to(caliper, { y: -8, duration: 0.5, ease: "back.out(2)" }, 3.96)
    .to(swing, { rotation: 15, duration: 0.5, ease: "power2.inOut" }, 3.96)
    .to(
      stage.hose,
      { attr: { d: hose(15) }, duration: 0.5, ease: "power2.inOut" },
      3.96,
    );

  // It hangs and swings itself still.
  let at = 4.46;
  SWINGS.forEach(({ angle, duration }) => {
    const move = { duration, ease: "sine.inOut" };
    timeline
      .to(swing, { rotation: angle, ...move }, at)
      .to(stage.hose, { attr: { d: hose(angle) }, ...move }, at);
    at += duration;
  });

  // The blue moves on to the pad.
  timeline
    .to(stage.lit, { autoAlpha: 0, duration: 0.3 }, 4.2)
    .to(stage.seatLit, { autoAlpha: 1, duration: 0.25 }, 4.65)
    .to(
      stage.seatWorn,
      {
        scale: 1.18,
        duration: 0.2,
        ease: "power2.out",
        repeat: 1,
        yoyo: true,
      },
      4.65,
    );

  return timeline;
}
