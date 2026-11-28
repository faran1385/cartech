import { gsap } from "gsap";
import { REST, TILT, jack } from "./geometry";
import type { Point, Shot } from "./geometry";
import type { Stage } from "./stage";

/* Moves that more than one chapter makes. */

/**
 * For a change with no motion. It is given a length because reverting a context
 * undoes zero-length `set`s last, whatever their place in the timeline, which
 * would leave parts of the still picture showing.
 */
export const AT_ONCE = { duration: 0.01, ease: "none" };

export const chapter = () =>
  gsap.timeline({ defaults: { duration: 0.5, ease: "power3.out" } });

export function look(
  timeline: gsap.core.Timeline,
  stage: Stage,
  view: Shot,
  at: number,
  duration: number,
  ease = "power3.inOut",
) {
  timeline.to(stage.camera, { ...view, duration, ease }, at);
}

/** The camera takes a knock. */
export function knock(
  timeline: gsap.core.Timeline,
  stage: Stage,
  at: number,
  strength: number,
) {
  timeline.to(
    stage.shake,
    { y: strength, duration: 0.05, ease: "none", repeat: 3, yoyo: true },
    at,
  );
}

/*
 * A fromTo must name in both halves every property it only wants to set, or the
 * value is not applied again when the lesson loops.
 */

/** A flash where something breaks free or clicks home. */
export function flash(
  timeline: gsap.core.Timeline,
  stage: Stage,
  at: number,
  point: Point,
) {
  timeline.fromTo(
    stage.burst,
    { autoAlpha: 1, x: point.x, y: point.y, scale: 0.6, rotation: 0 },
    {
      autoAlpha: 0,
      x: point.x,
      y: point.y,
      scale: 1.5,
      rotation: 25,
      duration: 0.32,
      immediateRender: false,
    },
    at,
  );
}

/**
 * Raises or lowers the car on the jack, from 0 (resting on its wheels) to 1.
 * The front wheel only leaves the floor once the spring has stretched out.
 */
export function raise(
  timeline: gsap.core.Timeline,
  stage: Stage,
  lift: number,
  at: number,
  duration: number,
  ease: string,
) {
  const low = jack(0);
  const next = jack(lift);
  const droop = gsap.utils.clamp(0, 1, (lift - 0.34) / 0.66);
  const move = { duration, ease };

  timeline
    .to(
      stage.body,
      {
        y: REST.body * (1 - lift),
        rotation: TILT * lift,
        ...move,
      },
      at,
    )
    .to(stage.ride, { y: REST.ride * (1 - droop), ...move }, at)
    .to(stage.jackSaddle, { y: next.saddle - low.saddle, ...move }, at)
    .to(stage.jackArms, { attr: { d: next.arms }, ...move }, at)
    .to(
      stage.jackCrank,
      { x: next.right - low.right, y: next.knee - low.knee, ...move },
      at,
    );
}

type Tray = Stage["nuts"];

/**
 * A part jumps off the car and arcs to its place in the tray, where it clicks
 * in and turns blue.
 */
export function collect(
  timeline: gsap.core.Timeline,
  tray: Tray,
  index: number,
  at: number,
  from: Point,
  to: Point,
  size: number,
) {
  const flight = 0.55;
  const part = tray.flying[index];

  timeline
    .fromTo(
      part,
      { autoAlpha: 1, x: from.x, y: from.y, scale: size, rotation: 0 },
      {
        autoAlpha: 1,
        x: to.x,
        duration: flight,
        ease: "power1.inOut",
        immediateRender: false,
      },
      at,
    )
    .to(part, { y: to.y, duration: flight, ease: "back.in(1.6)" }, at)
    .to(
      part,
      { scale: 2.3, rotation: 200, duration: flight / 2, ease: "power2.out" },
      at,
    )
    .to(
      part,
      { scale: 1, rotation: 360, duration: flight / 2, ease: "power2.in" },
      at + flight / 2,
    )
    // It clicks in.
    .to(tray.collected[index], { autoAlpha: 1, ...AT_ONCE }, at + flight)
    .to(
      part,
      {
        scale: 1.45,
        duration: 0.09,
        ease: "power2.out",
        repeat: 1,
        yoyo: true,
      },
      at + flight,
    )
    .fromTo(
      tray.pings[index],
      { autoAlpha: 1, scale: 0.6 },
      { autoAlpha: 0, scale: 2.1, duration: 0.45, immediateRender: false },
      at + flight,
    );
}

/** The trip back: out of the tray and onto the car, ready to be tightened. */
export function putBack(
  timeline: gsap.core.Timeline,
  tray: Tray,
  index: number,
  seat: Element,
  at: number,
  to: Point,
  size: number,
) {
  const flight = 0.42;
  const part = tray.flying[index];

  timeline
    .to(tray.collected[index], { autoAlpha: 0, ...AT_ONCE }, at)
    .to(part, { x: to.x, duration: flight, ease: "power1.inOut" }, at)
    .to(part, { y: to.y, duration: flight, ease: "power2.in" }, at)
    .to(part, { scale: size, rotation: 0, duration: flight }, at)
    .to(
      tray.slots[index],
      { autoAlpha: 0, scale: 0, duration: 0.25, ease: "back.in(2)" },
      at + 0.1,
    )
    .to(part, { autoAlpha: 0, ...AT_ONCE }, at + flight)
    .to(
      seat,
      { autoAlpha: 1, scale: 1.3, rotation: 0, ...AT_ONCE },
      at + flight,
    );
}
