import { PAD_SEAT, PAD_STAGE, SHOTS } from "../geometry";
import { AT_ONCE, chapter, flash, knock, look } from "../moves";
import type { Stage } from "../stage";

/** How much larger a pad is when held up face on, and edge on. */
const FACE = 1.5;
const EDGE = 1.02;

/**
 * "Swap the pads": the old pad is held up edge on and shown to be worn thin, it
 * is thrown away, and a thick new one fills the gauge and clicks into place.
 */
export function swapPads(stage: Stage) {
  const { worn, wornFace, wornSide, fresh, freshFace, freshSide } = stage;
  const { gaugeSlots, gaugeFull, gaugeLow, warning } = stage;
  const timeline = chapter();

  // Everything else steps back, and the pad comes out to be looked at.
  look(timeline, stage, SHOTS.pad, 0, 0.9);
  timeline
    .to(stage.dim, { autoAlpha: 0.84, duration: 0.6, ease: "none" }, 0.1)
    .fromTo(
      worn,
      { autoAlpha: 1, x: PAD_SEAT.x, y: PAD_SEAT.y, scale: 1, rotation: 0 },
      {
        autoAlpha: 1,
        x: PAD_STAGE.x,
        y: PAD_STAGE.y,
        scale: FACE,
        rotation: 0,
        duration: 0.7,
        ease: "back.out(1.3)",
        immediateRender: false,
      },
      0.25,
    )
    .to(stage.seatWorn, { autoAlpha: 0, ...AT_ONCE }, 0.25);

  // It turns edge on.
  timeline
    .to(wornFace, { scaleX: 0, duration: 0.16, ease: "power2.in" }, 1)
    .to(wornFace, { autoAlpha: 0, ...AT_ONCE }, 1.16)
    .fromTo(
      wornSide,
      { autoAlpha: 1, scaleX: 0 },
      {
        autoAlpha: 1,
        scaleX: 1,
        duration: 0.34,
        ease: "back.out(2.4)",
        immediateRender: false,
      },
      1.16,
    )
    .to(worn, { scale: EDGE, duration: 0.34 }, 1.16);

  // The gauge: one segment of five, and a warning.
  timeline
    .fromTo(
      gaugeSlots,
      { autoAlpha: 0, scale: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.3,
        ease: "back.out(3)",
        stagger: 0.05,
        immediateRender: false,
      },
      1.35,
    )
    .fromTo(
      gaugeLow,
      { autoAlpha: 1, scale: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.3,
        ease: "back.out(3)",
        immediateRender: false,
      },
      1.75,
    )
    .fromTo(
      warning,
      { autoAlpha: 0, scale: 0, rotation: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        rotation: 0,
        duration: 0.35,
        ease: "back.out(3.2)",
        immediateRender: false,
      },
      1.95,
    )
    .to(warning, { rotation: -14, duration: 0.09, ease: "sine.inOut" }, 2.3)
    .to(warning, { rotation: 11, duration: 0.11, ease: "sine.inOut" })
    .to(warning, { rotation: -6, duration: 0.1, ease: "sine.inOut" })
    .to(warning, { rotation: 0, duration: 0.1, ease: "sine.inOut" })
    .to(
      gaugeLow,
      {
        autoAlpha: 0.25,
        duration: 0.16,
        ease: "none",
        repeat: 3,
        yoyo: true,
      },
      2.2,
    )
    .fromTo(
      stage.wornPing,
      { autoAlpha: 1, scale: 0.5 },
      {
        autoAlpha: 0,
        scale: 2.4,
        duration: 0.45,
        repeat: 1,
        immediateRender: false,
      },
      2,
    );

  // Wound up, and thrown out.
  const toss = 2.95;
  timeline
    .to(
      worn,
      { x: "+=9", rotation: 12, duration: 0.18, ease: "power2.out" },
      toss,
    )
    .to(
      worn,
      { x: 20, rotation: -150, duration: 0.65, ease: "power1.in" },
      toss + 0.18,
    )
    .to(
      worn,
      { y: PAD_STAGE.y - 22, duration: 0.22, ease: "power2.out" },
      toss + 0.18,
    )
    .to(worn, { y: 220, duration: 0.43, ease: "power2.in" }, toss + 0.4)
    .to(worn, { autoAlpha: 0, ...AT_ONCE }, toss + 0.84)
    .to(gaugeLow, { autoAlpha: 0, duration: 0.2 }, toss + 0.2)
    .to(
      warning,
      { autoAlpha: 0, scale: 0, duration: 0.25, ease: "back.in(2)" },
      toss + 0.2,
    );

  // The new one slides in, and the gauge fills.
  timeline.fromTo(
    fresh,
    {
      autoAlpha: 1,
      x: PAD_STAGE.x + 150,
      y: PAD_STAGE.y,
      rotation: 20,
      scale: EDGE,
    },
    {
      autoAlpha: 1,
      x: PAD_STAGE.x,
      y: PAD_STAGE.y,
      rotation: 0,
      scale: EDGE,
      duration: 0.6,
      ease: "back.out(1.5)",
      immediateRender: false,
    },
    3.5,
  );
  timeline
    .fromTo(
      gaugeFull,
      { autoAlpha: 0, scale: 0 },
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.3,
        ease: "back.out(3)",
        stagger: 0.09,
        immediateRender: false,
      },
      4.05,
    )
    .to(
      gaugeFull,
      {
        x: 3,
        duration: 0.09,
        ease: "power2.out",
        repeat: 1,
        yoyo: true,
        stagger: 0.04,
      },
      4.75,
    );

  // Face on again, and home.
  timeline
    .to(freshSide, { scaleX: 0, duration: 0.15, ease: "power2.in" }, 5.05)
    .to(freshSide, { autoAlpha: 0, ...AT_ONCE }, 5.2)
    .fromTo(
      freshFace,
      { autoAlpha: 1, scaleX: 0 },
      {
        autoAlpha: 1,
        scaleX: 1,
        duration: 0.28,
        ease: "back.out(2)",
        immediateRender: false,
      },
      5.2,
    )
    .to(fresh, { scale: FACE, duration: 0.28 }, 5.2)
    .to([...gaugeSlots, ...gaugeFull], { autoAlpha: 0, duration: 0.25 }, 5.15)
    // A small draw back, then in.
    .to(
      fresh,
      { x: "-=9", scale: FACE * 1.1, duration: 0.2, ease: "power2.out" },
      5.5,
    )
    .to(
      fresh,
      {
        x: PAD_SEAT.x,
        y: PAD_SEAT.y,
        scale: 1,
        duration: 0.32,
        ease: "power3.in",
      },
      5.7,
    );
  flash(timeline, stage, 6.02, PAD_SEAT);
  knock(timeline, stage, 6.02, 2.5);

  // The lights come back up, and the copy on the disc takes over.
  timeline
    .to(stage.dim, { autoAlpha: 0, duration: 0.4, ease: "none" }, 6.1)
    .to(stage.seatFresh, { autoAlpha: 1, ...AT_ONCE }, 6.5)
    .to(fresh, { autoAlpha: 0, ...AT_ONCE }, 6.5);
  look(timeline, stage, SHOTS.refit, 6.1, 0.8);

  return timeline;
}
