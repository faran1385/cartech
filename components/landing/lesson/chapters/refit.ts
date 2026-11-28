import { BOLTS, NUTS, SHOTS, TYRE_RADIUS, hose, onScreen } from "../geometry";
import { AT_ONCE, chapter, flash, knock, look, putBack, raise } from "../moves";
import type { Stage } from "../stage";
import { LANDING, ORDER } from "./wheel";

/** When the wrench tightens the first nut, and the beat between nuts. */
const TIGHTEN = 5.05;
const BEAT = 0.19;
/** How far the car rolls in the road test. */
const DRIVE = 44;

/**
 * "Refit and test": the caliper, wheel and nuts go back on in quick succession,
 * the disc is spun and clamped, the car comes down, rolls, stops, and passes.
 */
export function refit(stage: Stage) {
  const { caliper, swing, ratchet, lever, bolts, rotor, wrench } = stage;
  const { travel, squash, roll, shadow, seated, socket } = stage;
  const timeline = chapter();

  // Off the hook and back over the disc.
  timeline
    .to(caliper, { y: -20, duration: 0.2, ease: "power2.out" }, 0.05)
    .to(caliper, { x: 0, duration: 0.5, ease: "power2.inOut" }, 0.2)
    .to(caliper, { y: 0, duration: 0.5, ease: "back.in(1.5)" }, 0.2)
    .to(swing, { rotation: -12, duration: 0.25, ease: "sine.inOut" }, 0.2)
    .to(swing, { rotation: 0, duration: 0.25, ease: "sine.inOut" }, 0.45)
    .to(
      stage.hose,
      { attr: { d: hose() }, duration: 0.5, ease: "power2.inOut" },
      0.2,
    )
    .to(stage.hook, { y: -90, duration: 0.35, ease: "back.in(1.4)" }, 0.45)
    .to(stage.hook, { autoAlpha: 0, ...AT_ONCE }, 0.8);
  knock(timeline, stage, 0.7, 1.8);

  // The bolts come back and are run in.
  BOLTS.forEach((bolt, index) => {
    putBack(
      timeline,
      stage.boltTray,
      index,
      bolts[index],
      0.55 + index * 0.14,
      onScreen(bolt, SHOTS.refit),
      SHOTS.refit.scale * 1.25,
    );
  });
  timeline.fromTo(
    ratchet,
    { autoAlpha: 0, x: 290, y: 150 },
    {
      autoAlpha: 1,
      x: BOLTS[0].x,
      y: BOLTS[0].y,
      duration: 0.35,
      immediateRender: false,
    },
    0.85,
  );
  [1.22, 1.64].forEach((at, index) => {
    timeline
      .to(lever, { rotation: "+=360", duration: 0.24, ease: "power2.in" }, at)
      .to(
        bolts[index],
        { rotation: 360, scale: 1, duration: 0.24, ease: "power2.in" },
        at,
      );
    flash(timeline, stage, at + 0.24, BOLTS[index]);
  });
  timeline
    .to(ratchet, { x: BOLTS[1].x, duration: 0.16, ease: "sine.inOut" }, 1.47)
    .to(ratchet, { y: BOLTS[1].y, duration: 0.16, ease: "power3.inOut" }, 1.47)
    .to(ratchet, { x: 290, y: 150, duration: 0.35, ease: "power3.in" }, 1.92)
    .to(ratchet, { autoAlpha: 0, ...AT_ONCE }, 2.28);

  // Test: the disc spins up, the caliper clamps, the disc stops dead.
  const clamp = 3.2;
  timeline
    .to(rotor, { rotation: 1087, duration: 1.15, ease: "power2.in" }, 2.05)
    .to(rotor, { rotation: 1080, duration: 0.16, ease: "back.out(3)" }, clamp)
    .fromTo(
      stage.blur,
      { autoAlpha: 0, rotation: 0 },
      {
        autoAlpha: 1,
        rotation: 1500,
        duration: 1.15,
        ease: "power2.in",
        immediateRender: false,
      },
      2.05,
    )
    .to(stage.blur, { autoAlpha: 0, ...AT_ONCE }, clamp)
    .to(stage.pulse, { scale: 0.9, duration: 0.07, ease: "power3.in" }, clamp)
    .to(
      stage.pulse,
      { scale: 1, duration: 0.35, ease: "back.out(4)" },
      clamp + 0.07,
    )
    .to(stage.lit, { autoAlpha: 1, ...AT_ONCE }, clamp)
    .to(stage.lit, { autoAlpha: 0, duration: 0.3 }, clamp + 0.35);
  flash(timeline, stage, clamp, { x: 205, y: 70 });
  knock(timeline, stage, clamp, 2.5);

  // The wheel rolls back and hops onto the studs.
  look(timeline, stage, SHOTS.wheelOn, 3.5, 0.65);
  const hop = 4.1;
  timeline
    .to(travel, { x: LANDING, duration: 0.42, ease: "power1.in" }, hop - 0.42)
    .to(shadow, { x: LANDING, duration: 0.42, ease: "power1.in" }, hop - 0.42)
    .to(roll, { rotation: -22, duration: 0.42, ease: "power1.in" }, hop - 0.42)
    .to(squash, { scaleY: 0.92, scaleX: 1.1, duration: 0.1 }, hop - 0.02)
    .to(travel, { x: 0, duration: 0.34, ease: "power2.inOut" }, hop + 0.08)
    .to(travel, { y: -5, duration: 0.24, ease: "power2.out" }, hop + 0.08)
    .to(travel, { y: 0, duration: 0.14, ease: "power2.in" }, hop + 0.32)
    .to(roll, { rotation: 0, duration: 0.38, ease: "power2.out" }, hop + 0.08)
    .to(squash, { scaleX: 1, scaleY: 1, duration: 0.24 }, hop + 0.08)
    .to(shadow, { x: 0, scaleX: 1, opacity: 0.6, duration: 0.38 }, hop + 0.08)
    .to(
      squash,
      {
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 0.07,
        repeat: 1,
        yoyo: true,
      },
      hop + 0.46,
    );
  knock(timeline, stage, hop + 0.46, 2.5);

  // The nuts fly home, and the wrench hammers them down.
  ORDER.forEach((nut, turn) => {
    putBack(
      timeline,
      stage.nuts,
      turn,
      seated[nut],
      4.45 + turn * 0.08,
      onScreen(NUTS[nut], SHOTS.wheelOn),
      SHOTS.wheelOn.scale * 1.3,
    );
  });
  ORDER.forEach((nut, turn) => {
    const at = TIGHTEN + turn * BEAT;
    const reach = turn === 0 ? 0.32 : 0.09;
    if (turn === 0) {
      timeline.fromTo(
        wrench,
        { autoAlpha: 0, x: 330, y: 150, rotation: 28, scale: 1 },
        {
          autoAlpha: 1,
          x: NUTS[nut].x,
          y: NUTS[nut].y,
          rotation: 0,
          scale: 1,
          duration: reach,
          immediateRender: false,
        },
        at - reach,
      );
    } else {
      timeline.to(
        wrench,
        {
          x: NUTS[nut].x,
          y: NUTS[nut].y,
          duration: reach,
          ease: "power2.inOut",
        },
        at - reach,
      );
    }
    timeline
      .to(socket, { rotation: "+=240", duration: 0.1, ease: "none" }, at)
      .to(
        seated[nut],
        { rotation: 240, scale: 1, duration: 0.1, ease: "none" },
        at,
      );
    flash(timeline, stage, at + 0.1, NUTS[nut]);
  });
  const tight = TIGHTEN + 4 * BEAT + 0.12;
  timeline
    .to(
      wrench,
      { x: 340, y: 170, rotation: 34, duration: 0.4, ease: "power3.in" },
      tight,
    )
    .to(wrench, { autoAlpha: 0, ...AT_ONCE }, tight + 0.4);

  // Pull right out, and let the car down.
  const down = 6.65;
  look(timeline, stage, SHOTS.wholeCar, down - 0.55, 0.8);
  raise(timeline, stage, 0, down, 0.6, "back.out(1.6)");
  timeline.to(
    stage.jack,
    { x: 170, autoAlpha: 0, duration: 0.45, ease: "back.in(1.4)" },
    down + 0.45,
  );

  // The road test: roll forward, brake, and the nose dips.
  const drive = down + 1;
  const turned = `-=${(DRIVE / TYRE_RADIUS) * (180 / Math.PI)}`;
  look(timeline, stage, SHOTS.roadTest, drive, 1, "power2.inOut");
  timeline
    .to(stage.car, { x: -DRIVE, duration: 0.9, ease: "power2.inOut" }, drive)
    .to(
      [roll, stage.rearRoll],
      { rotation: turned, duration: 0.9, ease: "power2.inOut" },
      drive,
    )
    .to(stage.dive, { rotation: 0.7, duration: 0.3, ease: "power1.out" }, drive)
    .to(
      stage.dive,
      { rotation: -1.8, duration: 0.3, ease: "power2.in" },
      drive + 0.52,
    )
    .to(
      stage.dive,
      { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" },
      drive + 0.86,
    );

  // Passed.
  const passed = drive + 1.2;
  timeline
    .fromTo(
      stage.success,
      { autoAlpha: 0, scale: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.5,
        ease: "back.out(2.4)",
        immediateRender: false,
      },
      passed,
    )
    .fromTo(
      stage.successRing,
      { autoAlpha: 1, scale: 1 },
      { autoAlpha: 0, scale: 2.4, duration: 0.7, immediateRender: false },
      passed + 0.2,
    )
    .to(stage.successTick, { drawSVG: "100%", duration: 0.3 }, passed + 0.22)
    .to(
      stage.lamp,
      { autoAlpha: 1, duration: 0.12, ease: "none", repeat: 3, yoyo: true },
      passed + 0.45,
    )
    // Cover for the next pass.
    .to(
      stage.veil,
      { autoAlpha: 1, duration: 0.35, ease: "none" },
      passed + 1.45,
    );

  return timeline;
}
