import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { HUB, NUTS, SLOTS, TYRE_RADIUS, FLOOR } from "./wheel-geometry";

gsap.registerPlugin(DrawSVGPlugin);

/** How close the camera comes for the nuts, and the point it grows from. */
const CLOSE = 1.42;
const LENS = { x: 160, y: 66 };
/** A star pattern, the way a wheel is really loosened. */
const ORDER = [0, 2, 4, 1, 3];
/** When the wrench reaches each nut, and how long it spins it. It speeds up. */
const HITS = [1.4, 2.25, 2.95, 3.55, 4.1];
const SPINS = [0.42, 0.34, 0.28, 0.24, 0.24];
/** How far the wheel ends up from the hub, and its size as it nears us. */
const PARKED = -88;
const NEARER = 1.05;

/** Where a point of the drawing appears while the camera is close. */
const onScreen = (point: { x: number; y: number }) => ({
  x: LENS.x + (point.x - LENS.x) * CLOSE,
  y: LENS.y + (point.y - LENS.y) * CLOSE,
});

/**
 * Builds one pass of "Take off the wheel": the camera moves in, an impact wrench
 * spins the five nuts off one after another, the wheel comes loose, drops, rolls
 * aside and leaves the caliper lit for the next step. It starts and ends behind
 * a veil, so it can loop.
 */
export function createWheelScene(root: Element) {
  const find = (name: string) =>
    root.querySelector<SVGElement>(`[data-wheel="${name}"]`)!;
  const all = (name: string) =>
    Array.from(root.querySelectorAll<SVGElement>(`[data-wheel="${name}"]`));

  const camera = find("camera");
  const wrench = find("wrench");
  const socket = find("socket");
  const whirl = find("whirl");
  const travel = find("travel");
  const squash = find("squash");
  const roll = find("roll");
  const shadow = find("shadow");
  const caliper = find("caliper");
  const lit = find("caliper-lit");
  const glint = find("glint");
  const veil = find("veil");
  const seated = all("seated");
  const flying = all("flying");
  const collected = all("collected");
  const slots = all("slot");
  const pings = all("ping");
  const dust = all("dust");
  const burst = find("burst");
  const ghosts = all("ghost");
  const check = find("done");
  const tick = find("tick");

  const hub = `${HUB.x} ${HUB.y}`;
  const bottom = `${HUB.x} ${HUB.y + TYRE_RADIUS}`;
  /** The drop that puts the tyre on the floor, allowing for its nearer size. */
  const drop = FLOOR - HUB.y - TYRE_RADIUS;
  const rolled = 34;
  const landing = PARKED + rolled;

  gsap.set(camera, { svgOrigin: `${LENS.x} ${LENS.y}` });
  gsap.set(wrench, { svgOrigin: "0 0", x: 330, y: 150, rotation: 28 });
  gsap.set([socket, whirl], { svgOrigin: "0 0" });
  gsap.set(roll, { svgOrigin: hub });
  gsap.set(squash, { svgOrigin: bottom });
  gsap.set(shadow, { svgOrigin: `${HUB.x} ${FLOOR + 3}` });
  gsap.set(caliper, { svgOrigin: hub });
  gsap.set(glint, { svgOrigin: hub, rotation: 150 });
  gsap.set([...flying, ...pings, ...ghosts, burst, check], {
    svgOrigin: "0 0",
  });
  gsap.set(tick, { drawSVG: "0%" });
  gsap.set(seated, { transformOrigin: "50% 50%" });
  gsap.set(slots, { transformOrigin: "50% 50%", scale: 0 });

  const timeline = gsap.timeline({
    defaults: { duration: 0.5, ease: "power3.out" },
  });

  timeline
    // Not rendered early: until play is pressed the picture stays in view.
    .fromTo(
      veil,
      { autoAlpha: 1 },
      { autoAlpha: 0, duration: 0.35, ease: "none", immediateRender: false },
      0,
    )
    // Move in on the hub, and set out a place for each nut.
    .to(camera, { scale: CLOSE, duration: 1.05, ease: "power3.inOut" }, 0.25)
    .to(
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
      .set(wrench, { rotation: 0 }, hit + spin)
      .set(whirl, { autoAlpha: 1 }, hit)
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
      .set(whirl, { autoAlpha: 0 }, hit + spin);

    // The nut jumps free and arcs to its place, leaving a short trail.
    const off = hit + spin;
    const from = onScreen(target);
    const to = SLOTS[turn];
    const flight = 0.55;
    timeline
      .fromTo(
        burst,
        { autoAlpha: 1, x: target.x, y: target.y, scale: 0.6, rotation: 0 },
        {
          autoAlpha: 0,
          scale: 1.5,
          rotation: 25,
          duration: 0.32,
          immediateRender: false,
        },
        off,
      )
      .set(seated[nut], { autoAlpha: 0 }, off)
      .fromTo(
        flying[turn],
        { autoAlpha: 1, x: from.x, y: from.y, scale: CLOSE * 1.3 },
        {
          x: to.x,
          duration: flight,
          ease: "power1.inOut",
          immediateRender: false,
        },
        off,
      )
      .to(
        flying[turn],
        { y: to.y, duration: flight, ease: "back.in(1.6)" },
        off,
      )
      .to(
        flying[turn],
        { scale: 2.3, rotation: 200, duration: flight / 2, ease: "power2.out" },
        off,
      )
      .to(
        flying[turn],
        { scale: 1, rotation: 360, duration: flight / 2, ease: "power2.in" },
        off + flight / 2,
      )
      // It clicks in.
      .set(collected[turn], { autoAlpha: 1 }, off + flight)
      .to(
        flying[turn],
        {
          scale: 1.45,
          duration: 0.09,
          ease: "power2.out",
          repeat: 1,
          yoyo: true,
        },
        off + flight,
      )
      .fromTo(
        pings[turn],
        { autoAlpha: 1, scale: 0.6 },
        {
          autoAlpha: 0,
          scale: 2.1,
          duration: 0.45,
          immediateRender: false,
        },
        off + flight,
      );

    [0, 1].forEach((trail) => {
      const ghost = ghosts[turn * 2 + trail];
      const start = off + 0.05 * (trail + 1);
      timeline
        .fromTo(
          ghost,
          {
            autoAlpha: 0.45 - trail * 0.22,
            x: from.x,
            y: from.y,
            scale: CLOSE * 1.2,
          },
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
    .set(wrench, { autoAlpha: 0 }, done + 0.7)
    // All five are in: a ripple along the row.
    .to(
      flying,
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
      check,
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
    .to(tick, { drawSVG: "100%", duration: 0.25 }, done + 1.05)
    // Pull back to give the wheel room.
    .to(
      camera,
      { scale: 1, duration: 0.65, ease: "power3.inOut" },
      done + 0.28,
    );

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
    .to(travel, { x: landing, duration: 0.34, ease: "power1.in" }, pull + 0.18)
    .to(travel, { y: drop, duration: 0.34, ease: "power3.in" }, pull + 0.18)
    .to(squash, { scale: NEARER, duration: 0.34, ease: "power1.in" }, "<")
    .to(roll, { rotation: -22, duration: 0.34, ease: "power1.in" }, "<")
    .to(shadow, { x: landing, scaleX: 1.35, opacity: 1, duration: 0.34 }, "<")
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
    .to(
      camera,
      { y: 3.5, duration: 0.05, ease: "none", repeat: 3, yoyo: true },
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
      { y: drop - 9, duration: 0.17, ease: "power2.out" },
      land + 0.08,
    )
    .to(travel, { y: drop, duration: 0.15, ease: "power2.in" }, land + 0.25)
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

  dust.forEach((puff) => {
    const offset = Number(puff.dataset.offset);
    timeline.fromTo(
      puff,
      {
        autoAlpha: 1,
        x: HUB.x + landing + offset,
        y: FLOOR - 1,
        scale: 0.35,
        transformOrigin: "50% 50%",
      },
      {
        autoAlpha: 0,
        x: HUB.x + landing + offset * 1.9,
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
  const turned = -22 - (rolled / (TYRE_RADIUS * NEARER)) * (180 / Math.PI);
  const away = land + 0.5;

  timeline
    .to(travel, { x: PARKED, duration: 0.75, ease: "power2.out" }, away)
    .to(shadow, { x: PARKED, duration: 0.75, ease: "power2.out" }, away)
    .to(roll, { rotation: turned, duration: 0.75, ease: "power2.out" }, away)
    .to(roll, { rotation: turned + 7, duration: 0.3, ease: "sine.inOut" })
    .to(roll, { rotation: turned + 4, duration: 0.25, ease: "sine.inOut" });

  const reveal = away + 0.35;

  timeline
    // What was behind it, and what comes next. The camera keeps creeping in
    // until the end, so the shot never freezes.
    .to(
      camera,
      { scale: 1.14, x: 28, duration: 1.9, ease: "power1.inOut" },
      reveal,
    )
    .fromTo(
      glint,
      { autoAlpha: 0.9, rotation: 150 },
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
      caliper,
      { scale: 1.09, duration: 0.2, ease: "power2.out", repeat: 1, yoyo: true },
      reveal + 0.55,
    )
    // Cover for the next pass.
    .to(veil, { autoAlpha: 1, duration: 0.35, ease: "none" }, reveal + 1.6);

  return timeline;
}
