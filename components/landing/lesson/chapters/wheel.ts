import {
  FLOOR,
  HUB,
  NUTS,
  NUT_SLOTS,
  SHOTS,
  TYRE_RADIUS,
  onScreen,
} from "../geometry";
import { AT_ONCE, chapter, collect, flash, knock, look } from "../moves";
import type { Stage } from "../stage";

/** A star pattern, the way a wheel is really loosened. */
export const ORDER = [0, 2, 4, 1, 3];
/** When the wrench reaches each nut, and how long it spins it. It speeds up. */
const HITS = [1.4, 2.25, 2.95, 3.55, 4.1];
const SPINS = [0.42, 0.34, 0.28, 0.24, 0.24];
/** How far the wheel ends up from the hub, and its size as it nears us. */
export const PARKED = -88;
const NEARER = 1.05;
/** The drop that puts the tyre on the floor, allowing for its nearer size. */
export const DROP = FLOOR - HUB.y - TYRE_RADIUS;
/** Where the wheel is when it lands, before it rolls aside. */
export const ROLLED = 34;
export const LANDING = PARKED + ROLLED;

/**
 * "Take off the wheel": the camera moves in, an impact wrench spins the five
 * nuts off one after another, the wheel comes loose, drops, rolls aside and
 * leaves the caliper lit for the next step.
 */
export function takeOffWheel(stage: Stage) {
  const {
    wrench,
    socket,
    whirl,
    travel,
    squash,
    roll,
    shadow,
    lit,
    glint,
    seated,
    dust,
    ghosts,
    tick,
  } = stage;
  const { slots } = stage.nuts;
  const timeline = chapter();

  // Move in on the hub, and set out a place for each nut.
  look(timeline, stage, SHOTS.nuts, 0.25, 1.05);
  timeline.to(
    slots,
    { autoAlpha: 1, scale: 1, ease: "back.out(2.5)", stagger: 0.06 },
    0.7,
  );

  // The wrench and the nuts.
  ORDER.forEach((nut, turn) => {
    const hit = HITS[turn];
    const spin = SPINS[turn];
    const target = NUTS[nut];
    const reach = turn === 0 ? 0.7 : hit - (HITS[turn - 1] + SPINS[turn - 1]);

    if (turn === 0) {
      timeline.to(
        wrench,
        {
          autoAlpha: 1,
          x: target.x,
          y: target.y,
          rotation: 0,
          duration: reach,
          ease: "back.out(1.25)",
        },
        hit - reach,
      );
    } else {
      // Off the nut, across, and back on: different easings bend the path.
      timeline
        .to(
          wrench,
          { x: target.x, duration: reach, ease: "sine.inOut" },
          hit - reach,
        )
        .to(
          wrench,
          { y: target.y, duration: reach, ease: "power3.inOut" },
          hit - reach,
        )
        .to(
          wrench,
          {
            scale: 1.16,
            duration: reach / 2,
            ease: "sine.out",
            repeat: 1,
            yoyo: true,
          },
          hit - reach,
        );
    }

    const tremble = Math.max(2, Math.round(spin / 0.05));
    timeline
      // Push on.
      .to(wrench, { scale: 0.92, duration: 0.07, ease: "power2.in" }, hit)
      .to(
        wrench,
        { scale: 1.05, duration: spin - 0.07, ease: "power1.out" },
        hit + 0.07,
      )
      // The motor: the socket and nut turn, the body kicks.
      .to(
        socket,
        { rotation: `-=${spin * 1500}`, duration: spin, ease: "power1.in" },
        hit,
      )
      .to(
        seated[nut],
        {
          rotation: -spin * 1500,
          scale: 1.3,
          duration: spin,
          ease: "power1.in",
        },
        hit,
      )
      .fromTo(
        wrench,
        { rotation: -3.5 },
        {
          rotation: 3.5,
          duration: spin / tremble,
          ease: "none",
          repeat: tremble - 1,
          yoyo: true,
          immediateRender: false,
        },
        hit,
      )
      .to(wrench, { rotation: 0, ...AT_ONCE }, hit + spin)
      .to(whirl, { autoAlpha: 1, ...AT_ONCE }, hit)
      .fromTo(
        whirl,
        { rotation: 0 },
        {
          rotation: -spin * 900,
          duration: spin,
          ease: "none",
          immediateRender: false,
        },
        hit,
      )
      .to(whirl, { autoAlpha: 0, ...AT_ONCE }, hit + spin);

    // The nut jumps free and arcs to its place, leaving a short trail.
    const off = hit + spin;
    const from = onScreen(target, SHOTS.nuts);
    const to = NUT_SLOTS[turn];
    const size = SHOTS.nuts.scale;
    const flight = 0.55;
    flash(timeline, stage, off, target);
    timeline.to(seated[nut], { autoAlpha: 0, ...AT_ONCE }, off);
    collect(timeline, stage.nuts, turn, off, from, to, size * 1.3);

    [0, 1].forEach((trail) => {
      const ghost = ghosts[turn * 2 + trail];
      const start = off + 0.05 * (trail + 1);
      timeline
        .to(ghost, { autoAlpha: 0.45 - trail * 0.22, ...AT_ONCE }, start)
        .fromTo(
          ghost,
          { x: from.x, y: from.y, scale: size * 1.2 },
          {
            x: to.x,
            scale: 0.8,
            duration: flight,
            ease: "power1.inOut",
            immediateRender: false,
          },
          start,
        )
        .to(ghost, { y: to.y, duration: flight, ease: "back.in(1.6)" }, start)
        .to(ghost, { autoAlpha: 0, duration: 0.15 }, start + flight - 0.15);
    });
  });

  const done = HITS[4] + SPINS[4];

  timeline
    // The wrench draws back, then leaves.
    .to(
      wrench,
      { x: "+=10", y: "+=6", scale: 1.12, duration: 0.22, ease: "power2.out" },
      done + 0.02,
    )
    .to(
      wrench,
      { x: 340, y: 170, rotation: 34, duration: 0.45, ease: "power3.in" },
      done + 0.24,
    )
    .to(wrench, { autoAlpha: 0, ...AT_ONCE }, done + 0.7)
    // All five are in: a ripple along the row.
    .to(
      stage.nuts.flying,
      {
        y: "-=4",
        duration: 0.14,
        ease: "power2.out",
        repeat: 1,
        yoyo: true,
        stagger: 0.05,
      },
      done + 0.62,
    )
    // Job done.
    .fromTo(
      stage.done,
      { autoAlpha: 0, scale: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.4,
        ease: "back.out(2.6)",
        immediateRender: false,
      },
      done + 0.8,
    )
    .to(tick, { drawSVG: "100%", duration: 0.25 }, done + 1.05);
  // Pull back to give the wheel room.
  look(timeline, stage, SHOTS.wheel, done + 0.28, 0.65);

  const loose = done + 0.82;

  timeline
    // Free of the nuts it sags and wobbles on the studs.
    .to(travel, { y: 2.5, duration: 0.16, ease: "power2.in" }, loose)
    .to(roll, { rotation: 5, duration: 0.14, ease: "sine.inOut" }, loose + 0.1)
    .to(roll, { rotation: -4, duration: 0.16, ease: "sine.inOut" })
    .to(roll, { rotation: 0, duration: 0.14, ease: "sine.inOut" });

  const pull = loose + 0.5;
  const land = pull + 0.52;

  timeline
    // A small move the other way, then out and down under its own weight.
    .to(travel, { x: 5, duration: 0.18, ease: "power2.out" }, pull)
    .to(travel, { x: LANDING, duration: 0.34, ease: "power1.in" }, pull + 0.18)
    .to(travel, { y: DROP, duration: 0.34, ease: "power3.in" }, pull + 0.18)
    .to(squash, { scale: NEARER, duration: 0.34, ease: "power1.in" }, "<")
    .to(roll, { rotation: -22, duration: 0.34, ease: "power1.in" }, "<")
    .to(shadow, { x: LANDING, scaleX: 1.35, opacity: 1, duration: 0.34 }, "<")
    // Impact: squash, camera kick, dust.
    .to(
      squash,
      {
        scaleX: NEARER * 1.13,
        scaleY: NEARER * 0.82,
        duration: 0.08,
        ease: "power2.out",
      },
      land,
    )
    // One hop, a smaller squash, still.
    .to(
      squash,
      {
        scaleX: NEARER * 0.97,
        scaleY: NEARER * 1.04,
        duration: 0.14,
        ease: "power2.out",
      },
      land + 0.08,
    )
    .to(
      travel,
      { y: DROP - 9, duration: 0.17, ease: "power2.out" },
      land + 0.08,
    )
    .to(travel, { y: DROP, duration: 0.15, ease: "power2.in" }, land + 0.25)
    .to(
      squash,
      {
        scaleX: NEARER * 1.04,
        scaleY: NEARER * 0.95,
        duration: 0.06,
      },
      land + 0.4,
    )
    .to(squash, { scaleX: NEARER, scaleY: NEARER, duration: 0.2 }, land + 0.46);

  knock(timeline, stage, land, 3.5);

  dust.forEach((puff) => {
    const offset = Number(puff.dataset.offset);
    timeline.fromTo(
      puff,
      {
        autoAlpha: 1,
        x: HUB.x + LANDING + offset,
        y: FLOOR - 1,
        scale: 0.35,
        transformOrigin: "50% 50%",
      },
      {
        autoAlpha: 0,
        x: HUB.x + LANDING + offset * 1.9,
        y: FLOOR - 8 - Math.abs(offset) / 6,
        scale: 1.25,
        duration: 0.65,
        ease: "power2.out",
        immediateRender: false,
      },
      land,
    );
  });

  // It rolls out of the way. The turn matches the distance covered.
  const turned = -22 - (ROLLED / (TYRE_RADIUS * NEARER)) * (180 / Math.PI);
  const away = land + 0.5;

  timeline
    .to(travel, { x: PARKED, duration: 0.75, ease: "power2.out" }, away)
    .to(shadow, { x: PARKED, duration: 0.75, ease: "power2.out" }, away)
    .to(roll, { rotation: turned, duration: 0.75, ease: "power2.out" }, away)
    .to(roll, { rotation: turned + 7, duration: 0.3, ease: "sine.inOut" })
    .to(roll, { rotation: turned + 4, duration: 0.25, ease: "sine.inOut" });

  const reveal = away + 0.35;

  // What was behind it, and what comes next. The camera keeps creeping in, so
  // the shot never freezes.
  look(timeline, stage, SHOTS.aside, reveal, 1.9, "power1.inOut");
  timeline
    .to(glint, { autoAlpha: 0.9, ...AT_ONCE }, reveal + 0.1)
    .fromTo(
      glint,
      { rotation: 150 },
      {
        rotation: 420,
        duration: 0.9,
        ease: "power2.inOut",
        immediateRender: false,
      },
      reveal + 0.1,
    )
    .to(glint, { autoAlpha: 0, duration: 0.2 }, reveal + 0.85)
    .to(lit, { autoAlpha: 1, duration: 0.25 }, reveal + 0.55)
    .to(
      stage.pulse,
      { scale: 1.09, duration: 0.2, ease: "power2.out", repeat: 1, yoyo: true },
      reveal + 0.55,
    );

  return timeline;
}
