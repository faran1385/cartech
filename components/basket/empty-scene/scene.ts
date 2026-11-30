/*
 * The story: he walks in pulling the cart, spins round, searches it, finds
 * nothing, jumps, checks again, turns to you and shrugs, then walks off.
 */
import { gsap } from "gsap";
import {
  FRONT_X,
  HANDLE_REACH,
  STOP_X,
  frontStance,
  stance,
  startPose,
  type Pose,
} from "./pose";
import { createRig } from "./rig";

/** Length of one walking step on the floor. */
const STRIDE = 32;
/** Steps that bring him in, and the longer way out of sight. */
const STEPS_IN = 11;
const STEPS_OUT = 12;
const distance = (steps: number) => (steps - 1) * STRIDE;

type Tween = gsap.TweenVars;

/** Builds one looping pass. GSAP's power1 is a true parabola: use it for falls. */
export function createScene(svg: Element) {
  const pose = startPose(STOP_X - distance(STEPS_IN));
  const draw = createRig(svg);
  const timeline = gsap.timeline({
    repeat: -1,
    repeatDelay: 0.4,
    defaults: { ease: "sine.inOut" },
    onUpdate: () => draw(pose),
  });

  const to = (
    at: number,
    duration: number,
    values: Partial<Pose>,
    ease?: Tween["ease"],
  ) => {
    timeline.to(pose, { ...values, duration, ...(ease ? { ease } : {}) }, at);
  };

  const blink = (at: number) => {
    to(at, 0.06, { eyeOpen: 0 }, "power1.in");
    to(at + 0.08, 0.09, { eyeOpen: 1 }, "power1.out");
  };

  /** One foot picks up, travels and lands: up and down under gravity. */
  const step = (
    at: number,
    duration: number,
    foot: "left" | "right",
    target: { x: number; z: number },
    yaw: number,
    height: number,
    ease: Tween["ease"] = "sine.inOut",
  ) => {
    to(
      at,
      duration,
      {
        [`${foot}X`]: target.x,
        [`${foot}Z`]: target.z,
        [`${foot}Yaw`]: yaw,
      },
      ease,
    );
    to(at, duration / 2, { [`${foot}Y`]: height }, "power1.out");
    to(at + duration / 2, duration / 2, { [`${foot}Y`]: 0 }, "power1.in");
  };

  /**
   * Walks right from one place to another. The first and last steps are half
   * length, so he speeds up and slows down; a planted foot never slides.
   */
  const walk = (at: number, from: number, steps: number, pace: number) => {
    let x = from;
    for (let i = 0; i < steps; i += 1) {
      const start = at + i * pace;
      const first = i === 0;
      const last = i === steps - 1;
      const next = x + (first || last ? STRIDE / 2 : STRIDE);
      const foot = i % 2 ? "left" : "right";
      const side = i % 2 ? -1 : 1;
      const ease = first ? "power1.in" : last ? "power1.out" : "none";

      to(start, pace, { x: next }, ease);
      // The cart is heavier: it lags as he sets off, and runs on as he stops.
      if (!last) {
        to(
          start,
          pace,
          { cartX: next - HANDLE_REACH },
          first ? "power2.in" : ease,
        );
      }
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
      to(start, pace / 2, { y: 1 }, "sine.out");
      to(start + pace / 2, pace / 2, { y: last ? 0 : -2.5 }, "sine.in");
      to(start, pace, { swing: last ? 0 : side });
      x = next;
    }
    return at + steps * pace;
  };

  // 1. Walking in, content.
  const arrived = walk(0, STOP_X - distance(STEPS_IN), STEPS_IN, 0.3);
  blink(1.3);
  const last = arrived - 0.3;
  to(last, 0.4, { cartX: STOP_X - HANDLE_REACH + 9 }, "power1.out");
  to(last + 0.4, 0.4, { cartX: STOP_X - HANDLE_REACH }, "sine.inOut");
  to(last + 0.3, 0.12, { cartTilt: -2.5 }, "power2.out");
  to(last + 0.42, 0.5, { cartTilt: 0 }, "elastic.out(1, 0.35)");
  // His own weight carries on a little too.
  to(arrived - 0.1, 0.2, { pitch: -3 }, "power2.out");
  to(arrived + 0.1, 0.3, { pitch: 3 });

  // 2. "Wait..." The eyes go first, then the head.
  let t = arrived + 0.2;
  to(t, 0.12, { gazeX: -1, mouthCurve: 0, mouthWidth: 7 }, "power2.out");
  to(t + 0.1, 0.25, { headYaw: -38, brow: 0.5, headTilt: -5 }, "power2.out");

  // 3. Spins round: a dip, the head leads, the feet follow one at a time.
  t += 0.62;
  to(t, 0.14, { y: -5, headYaw: 8, pitch: 7 }, "power2.out");
  to(t + 0.14, 0.17, { headYaw: -48 }, "power3.in");
  to(t + 0.19, 0.38, { yaw: -90 }, "back.out(1.3)");
  to(t + 0.31, 0.3, { headYaw: 0, headTilt: 0, gazeX: 0 }, "power2.out");
  to(t + 0.19, 0.18, { leftFling: 0.45 }, "power2.out");
  to(t + 0.4, 0.3, { leftFling: 0 });
  step(t + 0.16, 0.2, "left", stance(STOP_X, -90, -1, 9), -90, 9);
  step(t + 0.34, 0.2, "right", stance(STOP_X, -90, 1, -7), -90, 8);
  to(t + 0.2, 0.18, { y: 1 }, "power1.out");
  to(t + 0.38, 0.16, { y: -3 }, "power1.in");
  blink(t + 0.14);

  // 4. Leans in and rummages, faster and faster.
  t += 0.66;
  to(t, 0.45, { pitch: 38, headPitch: 15, y: -5 }, "power2.inOut");
  to(t + 0.06, 0.42, { leftReach: 1 }, "power2.inOut");
  to(t, 0.3, { gazeY: 0.9, brow: 0.1, mouthWidth: 6, mouthCurve: -0.1 });
  t += 0.48;
  const sweeps = [
    { x: -9, y: -3, time: 0.32 },
    { x: 10, y: 1, time: 0.28 },
    { x: -8, y: -5, time: 0.22 },
    { x: 9, y: -2, time: 0.18 },
    { x: -7, y: -6, time: 0.15 },
    { x: 8, y: -3, time: 0.15 },
  ];
  sweeps.forEach(({ x, y, time }, i) => {
    const way = Math.sign(x);
    to(t, time, { reachX: x, reachY: y });
    // Head, eyes and cart answer the hand a beat later.
    to(t + 0.05, time, {
      headYaw: way * -11,
      headTilt: way * 5,
      gazeX: way * 0.8,
      pitch: 38 + (i % 2 ? -3 : 2),
    });
    to(t + 0.04, time, { cartTilt: way * 1.1 });
    t += time;
  });

  // 5. Stillness. Nothing there. The outline of what should be.
  to(t, 0.2, { headYaw: 0, headTilt: 0, cartTilt: 0, gazeX: 0 }, "power2.out");
  to(t, 0.2, { reachY: -6, reachX: 0 }, "power2.out");
  to(t + 0.1, 0.2, { eyeWide: 0.35, brow: 0.2, mouthWidth: 5 });
  to(t + 0.2, 0.25, { ghost: 1, ghostLift: 8 }, "power2.out");
  to(t + 0.5, 0.1, { ghost: 0.25 }, "none");
  to(t + 0.6, 0.1, { ghost: 0.9 }, "none");
  blink(t + 0.35);
  blink(t + 0.58);

  // 6. The take: squash, then up, with the realisation.
  t += 0.95;
  to(t, 0.16, { y: -9, pitch: 43, eyeOpen: 0.55, brow: -0.4 }, "power2.out");
  const jump = t + 0.17;
  // Legs straighten, he flies, lands and soaks it up.
  to(jump, 0.07, { y: 0 }, "power2.in");
  to(jump + 0.07, 0.2, { y: 17, leftY: 15, rightY: 15 }, "power1.out");
  to(jump + 0.27, 0.19, { y: 0, leftY: 0, rightY: 0 }, "power1.in");
  to(jump + 0.46, 0.09, { y: -8 }, "power2.out");
  to(jump + 0.55, 0.35, { y: 0 }, "back.out(2.4)");
  to(jump, 0.22, { pitch: -9, headPitch: -9 }, "power4.out");
  to(jump + 0.5, 0.35, { pitch: -2, headPitch: 0 }, "back.out(2)");
  to(jump, 0.24, { leftReach: 0, leftFling: 1 }, "power3.out");
  to(jump + 0.03, 0.22, { rightGrip: 0, rightFling: 1 }, "back.out(1.8)");
  to(jump, 0.1, { eyeOpen: 1 }, "power2.out");
  to(
    jump,
    0.18,
    { eyeWide: 1, gazeY: 0, brow: 1.4, mouthOpen: 6, mouthWidth: 8 },
    "back.out(2.5)",
  );
  to(jump, 0.22, { shockScale: 1.12, shock: 1 }, "back.out(3)");
  to(jump + 0.55, 0.25, { shock: 0, shockScale: 1.3 }, "power1.in");
  to(jump, 0.3, { ghost: 0, ghostLift: 34 }, "power2.out");
  // Letting go shoves the cart away.
  to(jump, 0.22, { cartX: STOP_X - HANDLE_REACH - 8 }, "power2.out");
  to(jump + 0.22, 0.5, { cartX: STOP_X - HANDLE_REACH }, "sine.inOut");
  to(jump + 0.04, 0.1, { cartTilt: 3 }, "power2.out");
  to(jump + 0.14, 0.55, { cartTilt: 0 }, "elastic.out(1, 0.3)");

  // 7. Double take: one more sharp look, and a shake of the head.
  t = jump + 1.15;
  to(
    t,
    0.28,
    { leftFling: 0, rightFling: 0, leftGrip: 1, rightGrip: 1 },
    "power2.in",
  );
  to(t, 0.1, { pitch: -6 }, "power2.out");
  to(t + 0.1, 0.24, { pitch: 33, headPitch: 15, y: -4 }, "back.out(1.6)");
  to(t + 0.1, 0.2, {
    eyeWide: 0.3,
    gazeY: 1,
    brow: 0.3,
    worry: 0.6,
    mouthOpen: 0,
    mouthWidth: 8,
    mouthCurve: -0.4,
  });
  t += 0.4;
  [-20, 17, -9].forEach((turn) => {
    to(t, 0.15, {
      headYaw: turn,
      headTilt: turn * 0.45,
      gazeX: -Math.sign(turn) * 0.7,
    });
    t += 0.15;
  });
  to(t, 0.18, { headYaw: 0, headTilt: 0, gazeX: 0 });
  blink(t + 0.12);

  // 8. Straightens, finds you with his head, then brings the body round.
  t += 0.34;
  to(t, 0.42, { pitch: 0, headPitch: 0, y: 0 }, "power2.inOut");
  to(t + 0.08, 0.3, { leftGrip: 0, rightGrip: 0 });
  to(t + 0.2, 0.4, { headYaw: 78, gazeY: 0, eyeWide: 0 }, "power2.inOut");
  blink(t + 0.3);
  t += 0.55;
  to(t, 0.5, { yaw: 0, headYaw: 0, x: FRONT_X }, "power2.inOut");
  to(t, 0.23, { y: -2.5 });
  to(t + 0.27, 0.23, { y: 0 });
  step(t, 0.24, "right", frontStance(1), 12, 7);
  step(t + 0.22, 0.24, "left", frontStance(-1), -12, 6);
  to(t, 0.3, { mouthCurve: 0, mouthWidth: 9, worry: 0, brow: 0 });
  // The long look.
  t += 0.95;
  blink(t - 0.18);

  // 9. The shrug: down first, then everything up, the head tipping last.
  to(t, 0.16, { shoulders: -3.5, y: -3, headPitch: 4 }, "power2.out");
  t += 0.16;
  to(t, 0.32, { shoulders: 9.5, y: 1 }, "back.out(2.6)");
  to(t, 0.36, { leftShrug: 1 }, "back.out(1.7)");
  to(t + 0.03, 0.36, { rightShrug: 1 }, "back.out(1.7)");
  to(t + 0.08, 0.36, { headTilt: 12, headPitch: -4 }, "back.out(1.8)");
  to(t + 0.05, 0.25, {
    brow: 0.9,
    worry: 0.8,
    browSkew: 0.4,
    mouthCurve: -0.8,
    mouthWidth: 11,
    mouthSlant: 1.2,
  });
  to(t + 0.2, 0.35, { question: 1, questionScale: 1 }, "back.out(3.2)");
  to(t + 0.2, 1.6, { questionLift: 9 }, "sine.out");
  to(t + 0.5, 0.9, { shoulders: 8, headTilt: 10.5, y: 0 });
  blink(t + 0.95);

  // Everything drops under its own weight.
  t += 1.7;
  to(t, 0.25, { question: 0, questionScale: 0.7 }, "power2.in");
  to(t, 0.24, { shoulders: -3 }, "power2.in");
  to(t, 0.34, { leftShrug: 0 }, "power2.in");
  to(t + 0.03, 0.34, { rightShrug: 0 }, "power2.in");
  to(t + 0.26, 0.14, { y: -4 }, "power2.out");
  to(t + 0.4, 0.3, { y: 0, shoulders: -1.5 });
  to(t + 0.1, 0.4, {
    headTilt: 0,
    headPitch: 7,
    brow: 0,
    browSkew: 0,
    worry: 0.5,
    mouthCurve: -0.6,
    mouthWidth: 8,
    mouthSlant: 0,
    gazeY: 0.6,
  });

  // 10. Turns back, takes the handle and trudges off.
  t += 0.85;
  to(t, 0.25, { headYaw: 55 }, "power2.out");
  to(t + 0.1, 0.45, { yaw: 90, headYaw: 0, x: STOP_X }, "power2.inOut");
  // Knees give while he steps back to the handle.
  to(t + 0.04, 0.22, { y: -4.5 });
  to(t + 0.36, 0.2, { y: 0 });
  step(t + 0.08, 0.22, "left", stance(STOP_X, 90, -1), 90, 7);
  step(t + 0.3, 0.22, "right", stance(STOP_X, 90, 1), 90, 7);
  to(t + 0.28, 0.3, { rightGrip: 1, pitch: 11, shoulders: 0 }, "power2.inOut");
  const gone = walk(t + 0.64, STOP_X, STEPS_OUT, 0.34);
  // Out of sight before the loop starts over.
  to(
    gone - 0.34,
    0.34,
    { cartX: STOP_X + distance(STEPS_OUT) - HANDLE_REACH },
    "power1.out",
  );

  draw(pose);
  // The first pass skips the empty moment before he steps into view.
  return timeline.seek(0.6, false);
}
