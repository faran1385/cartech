/*
 * The story: he brings a frame, hammers in a nail (and his thumb), hangs the
 * frame, sets it straight and stands back, proud. Then he sees that it is
 * empty. He looks at you, rolls up his sleeves, nods, and goes to earn it.
 */
import { stance } from "@/components/character/pose";
import { createRig } from "@/components/character/rig";
import {
  createStory,
  distance,
  type Stride,
} from "@/components/character/timeline";
import {
  ADMIRE_X,
  CARRY,
  FRAME_DROP,
  NAIL,
  WORK_X,
  determined,
  startPose,
} from "./pose";
import { certificatesRig } from "./rig";

const STEPS_IN = 7;
const STEPS_OUT = 10;

/** Builds one looping pass. */
export function createScene(svg: Element) {
  const pose = startPose(WORK_X - distance(STEPS_IN));
  const { to, blink, step, walk, play } = createStory(
    pose,
    createRig(svg, certificatesRig),
  );
  /** Switches something over at once. */
  const cut = (at: number, values: Parameters<typeof to>[2]) =>
    to(at, 0.01, values, "none");
  /** A mark that flashes and fades. */
  const flash = (at: number, mark: "ping" | "ouch" | "shock", time = 0.25) => {
    cut(at, { [mark]: 1 });
    to(at + 0.08, time, { [mark]: 0 }, "power1.in");
  };

  to(0, 0.3, { stage: 1 });

  // 1. In he comes, frame and hammer.
  const carry = ({ at, pace, next, ease }: Stride) => {
    to(at, pace, { hangX: next + CARRY.ahead }, ease);
  };
  const arrived = walk(0, WORK_X - distance(STEPS_IN), STEPS_IN, 0.27, carry);
  blink(1);

  // 2. Stands the frame against the wall.
  let t = arrived;
  to(t, 0.34, { y: -17, pitch: 30, yaw: 72, headPitch: 8 }, "power2.inOut");
  to(t, 0.34, { hangX: NAIL.x, frameAngle: 0 }, "sine.inOut");
  to(t, 0.34, { hangY: FRAME_DROP }, "power1.in");
  t += 0.36;
  to(t, 0.3, { leftFrame: 0, y: 0, pitch: 4, headPitch: -6 }, "power2.inOut");

  // 3. Nail in place, hammer up.
  to(t + 0.08, 0.3, { leftNail: 1 }, "power2.out");
  to(t + 0.06, 0.34, { rightSwing: 1 }, "power2.out");
  cut(t + 0.34, { nail: 1 });
  to(t + 0.2, 0.2, {
    headYaw: 6,
    gazeX: 0.8,
    gazeY: -0.5,
    mouthCurve: 0.2,
    mouthWidth: 7,
  });
  /** The hammer falls onto the nail, and springs back. */
  const tap = (at: number, driven: number) => {
    to(at, 0.13, { strike: 1 }, "power2.in");
    to(at, 0.13, { pitch: 10 }, "power2.in");
    cut(at + 0.13, { nailIn: driven });
    flash(at + 0.13, "ping", 0.18);
    to(at + 0.13, 0.22, { strike: 0.15, pitch: 4 }, "power2.out");
  };
  t += 0.52;
  tap(t, 0.4);
  tap(t + 0.46, 0.75);

  // 4. Shows off with a big one, not looking.
  t += 0.94;
  to(t, 0.36, { strike: 0, big: 1, pitch: -4 }, "power2.inOut");
  to(t, 0.3, {
    eyeHappy: 1,
    mouthCurve: 1,
    mouthWidth: 12,
    headYaw: -35,
    headPitch: -10,
  });
  to(t + 0.42, 0.12, { strike: 1, miss: 1, pitch: 13 }, "power3.in");
  const ouch = t + 0.54;
  cut(ouch, {
    eyeHappy: 0,
    eyeWide: 1,
    brow: 1.4,
    mouthOpen: 7,
    mouthWidth: 8,
    mouthCurve: -0.2,
    headYaw: 0,
    gazeY: 0,
  });
  flash(ouch, "ouch", 0.4);
  flash(ouch, "shock", 0.45);
  to(ouch, 0.22, { shockScale: 1.15 }, "back.out(3)");

  // Hops, drops the hammer and flaps the hand.
  t = ouch + 0.1;
  to(t, 0.2, { leftNail: 0, leftShake: 1, miss: 0 }, "power3.out");
  to(t + 0.04, 0.2, { rightSwing: 0 }, "power2.out");
  to(t + 0.06, 0.08, { hammerHeld: 0 }, "none");
  cut(t + 0.2, { hammerFront: 0 });
  to(t + 0.06, 0.38, { hammerY: 4 }, "power2.in");
  to(t + 0.44, 0.1, { hammerY: 11, hammerAngle: -8 }, "power1.out");
  to(t + 0.54, 0.1, { hammerY: 4, hammerAngle: 0 }, "power1.in");
  to(t, 0.19, { y: 12, leftY: 11, rightY: 11, pitch: -8 }, "power1.out");
  to(t + 0.19, 0.18, { y: 0, leftY: 0, rightY: 0 }, "power1.in");
  to(t + 0.37, 0.08, { y: -7, pitch: 8 }, "power2.out");
  to(t + 0.45, 0.25, { y: -1 }, "back.out(2)");
  to(t + 0.2, 0.12, {
    eyeOpen: 0.12,
    eyeWide: 0,
    brow: -0.6,
    worry: 0.9,
    mouthOpen: 4,
    mouthWidth: 13,
    mouthCurve: -0.7,
    headTilt: -7,
  });
  [1, -1, 1, -1, 1, -1, 1].forEach((way, i) => {
    to(t + 0.2 + i * 0.075, 0.075, { shakeY: way });
  });
  // Blows on it.
  t += 0.75;
  to(t, 0.22, { leftShake: 0, leftBlow: 1, shakeY: 0 });
  to(t, 0.25, {
    eyeOpen: 0.7,
    mouthWidth: 4,
    mouthOpen: 3,
    mouthCurve: 0,
    headTilt: 4,
    headPitch: 6,
    brow: 0.3,
    headYaw: -8,
  });
  to(t + 0.28, 0.14, { shoulders: -3 });
  to(t + 0.42, 0.14, { shoulders: 0 });

  // 5. Picks the frame up and hangs it.
  t += 0.62;
  to(t, 0.34, { leftBlow: 0, leftFrame: 1, rightFrame: 1 }, "power2.inOut");
  to(t, 0.34, { y: -19, pitch: 34, headPitch: 10, headYaw: 0 }, "power2.inOut");
  to(t, 0.25, {
    eyeOpen: 1,
    mouthOpen: 0,
    mouthWidth: 9,
    mouthCurve: 0.3,
    worry: 0,
    brow: 0,
    headTilt: 0,
    gazeX: 0.6,
  });
  t += 0.4;
  to(t, 0.46, { hangY: NAIL.height, frameAngle: 8 }, "power2.inOut");
  to(t, 0.46, { y: 0, pitch: 3, headPitch: -8 }, "power2.inOut");
  // Lets go: it swings like a pendulum, and settles crooked.
  t += 0.52;
  to(t, 0.22, { leftFrame: 0, rightFrame: 0 });
  [-19, 2, -14, -4.5, -10, -8].forEach((angle, i) => {
    to(t + i * 0.25, 0.25, { frameAngle: angle });
  });
  to(t + 0.1, 0.3, { pitch: -3, headYaw: -4, gazeX: 0.8 });
  blink(t + 0.7);
  to(t + 1.05, 0.25, { browSkew: 1, mouthCurve: -0.2, headTilt: -8 });

  // 6. One finger puts it right.
  t += 1.4;
  to(t, 0.3, { rightPoint: 1, y: -1, pitch: 4, headPitch: 6 }, "power2.out");
  to(t + 0.36, 0.2, { frameAngle: 1.5 }, "power2.inOut");
  to(t + 0.56, 0.14, { frameAngle: 0 });
  to(t + 0.62, 0.22, { rightPoint: 0 });
  to(t + 0.5, 0.25, {
    browSkew: 0,
    headTilt: 0,
    mouthCurve: 0.9,
    mouthWidth: 12,
  });

  // 7. Steps back to admire it: chest out, eyes shut.
  t += 0.84;
  to(t, 0.5, { x: ADMIRE_X, yaw: 28 }, "sine.inOut");
  to(t, 0.25, { y: -4 });
  to(t + 0.3, 0.2, { y: 0 });
  step(t, 0.22, "left", stance(ADMIRE_X, 10, -1, 0, 11), 4, 8);
  step(t + 0.22, 0.22, "right", stance(ADMIRE_X, 34, 1, 0, 11), 42, 8);
  to(t + 0.15, 0.4, { leftHips: 1, rightHips: 1 }, "back.out(1.4)");
  to(
    t + 0.3,
    0.4,
    {
      pitch: -8,
      shoulders: 5,
      headPitch: -15,
      headYaw: -18,
      headTilt: 7,
      gazeX: 0,
    },
    "back.out(2)",
  );
  to(t + 0.35, 0.2, { eyeHappy: 1, mouthWidth: 15, mouthCurve: 1, brow: 0.6 });
  // A long, satisfied breath.
  to(t + 0.8, 0.45, { shoulders: 8, y: 1.5 });
  to(t + 1.25, 0.45, { shoulders: 5, y: 0 });

  // 8. Opens his eyes... and looks again.
  t += 1.75;
  cut(t, { eyeHappy: 0 });
  to(t, 0.14, { headTilt: 0, headPitch: -4, brow: 0.2, mouthWidth: 11 });
  to(t + 0.12, 0.14, { gazeX: 1 });
  to(t + 0.18, 0.22, { headYaw: 48 }, "power2.out");
  to(t + 0.42, 0.12, { mouthCurve: 0, mouthWidth: 7, eyeWide: 0.4 });
  t += 0.5;
  to(t, 0.35, { x: ADMIRE_X + 15, yaw: 68, headYaw: 12 }, "power2.inOut");
  to(t, 0.18, { y: -3 });
  to(t + 0.2, 0.18, { y: -1 });
  step(t, 0.18, "right", stance(ADMIRE_X + 22, 75, 1, 6), 80, 7);
  step(t + 0.17, 0.18, "left", stance(ADMIRE_X + 8, 75, -1, 0, 9), 62, 5);
  to(t, 0.3, { leftHips: 0, rightHips: 0, shoulders: 0 });
  to(t + 0.1, 0.35, { pitch: 20, headPitch: 2 }, "back.out(1.8)");
  to(t + 0.15, 0.2, { eyeWide: 0.8, brow: 1, mouthOpen: 3 }, "back.out(2)");
  // For a moment he can almost see it.
  [1, 0.2, 0.9, 0.35, 1].forEach((ghost, i) => {
    to(t + 0.4 + i * 0.1, 0.09, { ghost }, "none");
  });
  to(t + 1.2, 0.35, { ghost: 0 }, "power1.in");
  blink(t + 1.15);

  // 9. Deflates.
  t += 1.4;
  to(t, 0.45, {
    pitch: 10,
    shoulders: -6,
    headPitch: 17,
    y: -3,
    eyeWide: 0,
    eyeOpen: 0.75,
    gazeY: 0.8,
    brow: -0.1,
    worry: 0.9,
    mouthOpen: 0,
    mouthWidth: 9,
    mouthCurve: -0.8,
  });

  // 10. To you. A decision.
  t += 0.75;
  to(t, 0.4, { yaw: 14, x: ADMIRE_X + 8, headYaw: -10 }, "power2.inOut");
  to(t, 0.18, { y: -5 });
  to(t + 0.22, 0.2, { y: 0 });
  step(t, 0.18, "right", stance(ADMIRE_X + 8, 20, 1, 0, 11), 28, 6);
  step(t + 0.17, 0.18, "left", stance(ADMIRE_X + 8, -6, -1, 0, 11), -12, 5);
  to(t + 0.1, 0.35, {
    pitch: 0,
    shoulders: 0,
    headPitch: 0,
    eyeOpen: 1,
    gazeY: 0,
  });
  to(t + 0.45, 0.2, { ...determined, shoulders: 3 }, "back.out(2)");

  // Sleeves: one, then the other.
  t += 0.7;
  to(t, 0.22, { leftAcross: 1, rightRoll: 1 }, "power2.out");
  to(t + 0.22, 0.26, { rightRollAt: 1, leftSleeve: 1 }, "power2.inOut");
  to(t + 0.5, 0.22, {
    leftAcross: 0,
    rightRoll: 0,
    rightAcross: 1,
    leftRoll: 1,
  });
  to(t + 0.72, 0.26, { leftRollAt: 1, rightSleeve: 1 }, "power2.inOut");
  to(
    t + 1,
    0.22,
    { rightAcross: 0, leftRoll: 0, rightFist: 1 },
    "back.out(1.6)",
  );
  // Two firm nods.
  t += 1.22;
  [0, 0.28].forEach((at) => {
    to(t + at, 0.13, { headPitch: 16, y: -2.5 }, "power2.in");
    to(
      t + at + 0.13,
      0.15,
      { headPitch: determined.headPitch, y: 0 },
      "power2.out",
    );
  });

  // 11. Off to earn it.
  t += 0.66;
  to(t, 0.26, {
    yaw: 90,
    headYaw: 0,
    headTilt: 0,
    headPitch: -3,
    pitch: 11,
    rightFist: 0,
  });
  const from = ADMIRE_X + 8;
  step(t, 0.14, "left", stance(from, 90, -1), 90, 6);
  step(t + 0.13, 0.14, "right", stance(from, 90, 1), 90, 6);
  const gone = walk(t + 0.28, from, STEPS_OUT, 0.22);
  to(gone - 0.35, 0.35, { stage: 0 }, "power1.in");

  // The first pass skips the empty moment before he steps into view.
  return play(0.6);
}
