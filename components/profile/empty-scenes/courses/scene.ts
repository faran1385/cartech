/*
 * The story: he walks in with a folding stool, sits down to watch, and nothing
 * plays. The remote fails, so does a whack, and then he finds the screen was
 * never plugged in. He drops back onto the stool, chin on hand, and waits.
 */
import { stance } from "@/components/character/pose";
import { createRig } from "@/components/character/rig";
import { createStory, distance } from "@/components/character/timeline";
import {
  ARRIVE_X,
  DROP_X,
  SEAT_Y,
  SEAT_YAW,
  STOOL_X,
  seatStance,
  startPose,
  waiting,
} from "./pose";
import { coursesRig } from "./rig";

const STEPS_IN = 7;
/** Where he stands to hit the screen, and how far behind it he goes. */
const WHACK_X = 232;
const BEHIND_X = 312;

/** Builds one looping pass. */
export function createScene(svg: Element) {
  const pose = startPose(ARRIVE_X - distance(STEPS_IN));
  const { to, blink, step, walk, play } = createStory(
    pose,
    createRig(svg, coursesRig),
  );
  /** Switches something over at once. */
  const cut = (at: number, values: Parameters<typeof to>[2]) =>
    to(at, 0.01, values, "none");

  to(0, 0.3, { stage: 1 });

  // 1. In he comes, looking forward to it.
  const arrived = walk(0, ARRIVE_X - distance(STEPS_IN), STEPS_IN, 0.27);
  blink(1.1);

  // 2. Flicks the stool open behind him and sits.
  let t = arrived;
  to(t, 0.3, { yaw: SEAT_YAW, pitch: 15, y: -5, headYaw: -12 });
  to(t, 0.28, { leftCarry: 0, leftPlace: 1 }, "power2.inOut");
  to(t + 0.08, 0.26, { stoolOpen: 1 }, "back.out(2.2)");
  to(t + 0.24, 0.14, { stoolHeld: 0 }, "power1.in");
  to(t + 0.24, 0.16, { stoolHeight: 0 }, "power1.in");
  to(t + 0.42, 0.25, { leftPlace: 0 });
  step(t + 0.04, 0.22, "left", seatStance(-1), SEAT_YAW - 10, 6);
  step(t + 0.26, 0.22, "right", seatStance(1), SEAT_YAW + 6, 6);
  // Down under his own weight, a small bounce, settle.
  t += 0.52;
  to(t, 0.18, { pitch: 28, headYaw: 0 }, "sine.out");
  to(t + 0.05, 0.25, { x: STOOL_X }, "sine.inOut");
  to(t + 0.05, 0.25, { y: SEAT_Y - 2.5 }, "power1.in");
  to(t + 0.3, 0.12, { y: SEAT_Y + 1.5 }, "power1.out");
  to(t + 0.42, 0.14, { y: SEAT_Y }, "power1.in");
  to(t + 0.3, 0.3, { pitch: 8, leftRest: 1, rightRest: 1 }, "back.out(1.8)");
  to(t + 0.32, 0.08, { stoolOpen: 1.1 }, "power2.out");
  to(t + 0.4, 0.25, { stoolOpen: 1 }, "back.out(3)");
  blink(t + 0.3);

  // 3. Rubs his hands: this is going to be good.
  t += 0.55;
  to(
    t,
    0.18,
    { rub: 1, leftRest: 0, rightRest: 0, pitch: 15 },
    "back.out(1.5)",
  );
  to(t, 0.2, {
    eyeHappy: 1,
    mouthWidth: 14,
    mouthCurve: 1,
    headTilt: -5,
    headYaw: -24,
    shoulders: 4,
  });
  [1, -1, 1, -1, 1].forEach((way, i) => {
    to(t + 0.14 + i * 0.1, 0.1, { rubPhase: way });
  });
  to(t + 0.64, 0.12, { rubPhase: 0 });

  // 4. Takes out the remote and presses play.
  t += 0.74;
  to(t, 0.2, { rub: 0, leftRest: 1, rightPocket: 1, shoulders: 0 });
  to(t, 0.12, { eyeHappy: 0, headTilt: 0, mouthWidth: 10, mouthCurve: 0.7 });
  cut(t + 0.2, { remote: 1 });
  to(t + 0.21, 0.26, { rightPocket: 0, rightAim: 1 }, "back.out(1.5)");
  to(t + 0.2, 0.24, { headYaw: 20, gazeX: 0.8, pitch: 6, brow: 0.4 });
  /** One press: a quick thrust, and the signal leaves the remote. */
  const press = (at: number, force: number, time: number) => {
    to(at, time, { press: force }, "power3.out");
    to(at + time, time * 1.3, { press: 0 });
    to(at + time * 0.6, time * 0.5, { signal: 1 }, "power1.out");
    to(at + time * 1.4, time, { signal: 0 }, "power1.in");
  };
  t += 0.52;
  press(t, 0.6, 0.1);
  to(t + 0.12, 0.12, { play: 1 });
  // Waits. Nothing happens.
  to(t + 0.38, 0.18, { browSkew: 1, mouthCurve: 0, mouthWidth: 7 });
  blink(t + 0.4);
  t += 0.66;
  to(t, 0.12, { press: -0.5, pitch: 2 }, "power2.out");
  press(t + 0.12, 1, 0.09);
  to(t + 0.12, 0.12, { pitch: 16, brow: -0.5, browSkew: 0 }, "power3.out");
  to(t + 0.2, 0.08, { play: 0.25 }, "none");
  to(t + 0.28, 0.08, { play: 1 }, "none");
  // Mashes it.
  t += 0.46;
  [0, 1, 2].forEach((i) => press(t + i * 0.13, 0.8, 0.06));
  to(t, 0.3, { mouthWidth: 12, mouthOpen: 2.5, mouthCurve: -0.6, worry: -0.5 });
  // Shakes it.
  t += 0.42;
  [1, -1, 1, -1, 1, -1].forEach((way, i) => {
    to(t + i * 0.085, 0.085, { jolt: way });
    to(t + i * 0.085 + 0.03, 0.085, { headTilt: way * 3, pitch: 12 + way * 3 });
  });
  to(t + 0.51, 0.1, { jolt: 0, headTilt: 0 });

  // 5. Throws it over his shoulder, and gets up.
  t += 0.66;
  to(t, 0.18, { rightAim: 0, rightToss: 1, mouthOpen: 0 }, "power2.in");
  to(t, 0.18, { pitch: -4, headYaw: -10, gazeX: 0 });
  const letGo = t + 0.15;
  to(letGo, 0.07, { remoteHeld: 0 }, "none");
  to(letGo, 0.6, { remoteX: STOOL_X - 40, remoteSpin: 456 }, "none");
  to(letGo, 0.17, { remoteY: 120 }, "power1.out");
  to(letGo + 0.17, 0.43, { remoteY: 3 }, "power1.in");
  // One bounce, then it lies flat.
  to(letGo + 0.6, 0.12, { remoteY: 14 }, "power1.out");
  to(letGo + 0.72, 0.12, { remoteY: 3 }, "power1.in");
  to(letGo + 0.6, 0.24, { remoteX: STOOL_X - 46, remoteSpin: 456 }, "none");
  to(t + 0.24, 0.26, { rightToss: 0 });
  t += 0.34;
  // Weight forward first, then up.
  to(t, 0.2, { pitch: 32, headYaw: 0, leftRest: 0, rightRest: 0 });
  to(t + 0.18, 0.28, { y: 0, x: STOOL_X + 24 }, "power2.out");
  to(t + 0.22, 0.28, { pitch: 5, yaw: 90 });
  step(t + 0.34, 0.2, "right", stance(WHACK_X, 90, 1, 5), 90, 9);
  step(t + 0.52, 0.2, "left", stance(WHACK_X, 90, -1, -6), 90, 8);
  to(t + 0.34, 0.4, { x: WHACK_X });
  to(t + 0.52, 0.2, { y: -2 });

  // 6. The mechanic's cure: wind up and whack it.
  t += 0.74;
  to(t, 0.26, { rightWind: 1, pitch: -9, headPitch: -6 }, "power2.out");
  to(t, 0.2, { brow: -0.8, worry: -0.7, mouthCurve: -0.2, mouthWidth: 8 });
  const strike = t + 0.34;
  to(strike, 0.12, { rightWind: 0, rightStrike: 1 }, "power3.in");
  to(strike, 0.12, { pitch: 17, headPitch: 4, y: -4 }, "power3.in");
  const impact = strike + 0.12;
  cut(impact, { hit: 1 });
  to(impact + 0.08, 0.22, { hit: 0 }, "power1.in");
  // A damped swing: the same beat every time, less far.
  [8, -5, 3, -1.6, 0.6, 0].forEach((angle, i) => {
    to(
      impact + i * 0.12,
      0.12,
      { wobble: angle },
      i ? "sine.inOut" : "power2.out",
    );
  });
  to(impact, 0.1, { eyeOpen: 0.2 }, "none");
  to(impact + 0.12, 0.1, { eyeOpen: 1 });
  to(impact + 0.14, 0.25, { rightStrike: 0.45, y: 0 });
  // Something is happening!
  [1, 0.15, 0.9, 0.3, 1].forEach((opacity, i) => {
    to(impact + 0.22 + i * 0.09, 0.08, { bar: opacity }, "none");
  });
  to(impact + 0.3, 0.2, {
    eyeWide: 0.7,
    brow: 1,
    worry: 0,
    mouthCurve: 0.9,
    mouthWidth: 9,
    mouthOpen: 4,
    pitch: 22,
    headYaw: 4,
  });
  // And gone.
  to(impact + 0.86, 0.07, { bar: 0.2 }, "none");
  to(impact + 0.95, 0.07, { bar: 0.7 }, "none");
  to(impact + 1.04, 0.12, { bar: 0 }, "power1.in");
  to(impact + 1.04, 0.25, {
    eyeWide: 0,
    brow: 0.1,
    mouthOpen: 0,
    mouthCurve: -0.5,
    pitch: 8,
    rightStrike: 0,
    headPitch: 0,
  });
  blink(impact + 1.14);

  // 7. Round the back he goes.
  t = impact + 1.34;
  cut(t, { screenFront: 1 });
  to(t + 0.05, 0.62, { x: BEHIND_X }, "sine.inOut");
  to(t, 0.4, { y: -27, pitch: 52, headPitch: 6 });
  to(t + 0.35, 0.42, { rightDig: 1 });
  step(t, 0.19, "right", stance(BEHIND_X - 48, 90, 1, 6), 90, 7);
  step(t + 0.19, 0.2, "left", stance(BEHIND_X - 20, 90, -1), 90, 7);
  step(t + 0.38, 0.2, "right", stance(BEHIND_X + 12, 90, 1), 90, 6);
  // Rummaging shakes the stand.
  [1.8, -2.2, 1.6, -1.2, 0].forEach((angle, i) => {
    to(t + 0.55 + i * 0.12, 0.12, { wobble: angle });
  });
  // His hand closes on the plug.
  to(t + 0.82, 0.16, { plugHeld: 1 }, "power2.out");

  // 8. Out he backs, holding what he found.
  t += 1.2;
  to(t, 0.62, { x: WHACK_X - 6 }, "sine.inOut");
  to(t + 0.1, 0.45, { y: 0, pitch: 0, headPitch: 0 }, "power2.inOut");
  to(t + 0.05, 0.45, { rightDig: 0, rightHold: 1 }, "power2.inOut");
  step(t, 0.2, "left", stance(WHACK_X + 24, 90, -1), 90, 7);
  step(t + 0.18, 0.2, "right", stance(WHACK_X + 4, 90, 1), 90, 7);
  step(t + 0.36, 0.22, "left", stance(WHACK_X - 14, 90, -1), 90, 7);
  cut(t + 0.64, { screenFront: 0 });
  // The cord swings to rest.
  [15, -10, 7, -4.5, 2.5, -1, 0].forEach((swing, i) => {
    to(t + 0.2 + i * 0.28, 0.28, { cableSwing: swing });
  });
  // Looks at the plug, follows the cable down, then at the screen.
  t += 0.66;
  to(t, 0.2, {
    yaw: 70,
    headYaw: -6,
    headTilt: -6,
    gazeX: 0.8,
    mouthCurve: 0,
    mouthWidth: 7,
    worry: 0.2,
  });
  to(t + 0.34, 0.3, { headPitch: 17, headTilt: 3, gazeY: 1, gazeX: 0.2 });
  to(t + 0.78, 0.22, { headPitch: -2, headYaw: 30, gazeY: 0, gazeX: 0.8 });
  blink(t + 0.82);

  // 9. Defeated, he backs up, lets go and drops onto the stool.
  t += 1.15;
  to(t, 0.3, { headYaw: 0, headPitch: 12, gazeX: 0, shoulders: -4, yaw: 75 });
  to(t, 0.34, { x: STOOL_X + 22, pitch: 8 });
  step(t, 0.22, "left", seatStance(-1), SEAT_YAW - 10, 6);
  step(t + 0.18, 0.22, "right", seatStance(1), SEAT_YAW + 6, 6);
  // Knees give while the second foot catches up.
  to(t + 0.04, 0.18, { y: -5 });
  to(t + 0.3, 0.14, { y: -1 });
  // The plug falls.
  cut(t, { plugX: DROP_X, plugTurn: -82 });
  const drop = t + 0.28;
  to(drop, 0.2, { rightHold: 0 });
  to(drop + 0.04, 0.32, { plugHeld: 0 }, "power2.in");
  t += 0.44;
  to(t, 0.3, { yaw: SEAT_YAW, x: STOOL_X }, "sine.inOut");
  to(t, 0.28, { y: SEAT_Y - 3.5, pitch: 14 }, "power1.in");
  to(t + 0.28, 0.14, { y: SEAT_Y + 2, shoulders: 2 }, "power1.out");
  to(t + 0.42, 0.16, { y: SEAT_Y, shoulders: -2 }, "power1.in");
  to(t + 0.28, 0.08, { stoolOpen: 1.1 }, "power2.out");
  to(t + 0.36, 0.25, { stoolOpen: 1 }, "back.out(3)");

  // 10. Chin on hand. A look at you. And he waits.
  t += 0.56;
  to(t, 0.5, waiting, "power2.inOut");
  to(t, 0.3, { shoulders: 3, gazeX: 0, gazeY: 0 });
  /** Lids down, a pause, and up again. */
  const slowBlink = (at: number) => {
    to(at, 0.24, { eyeOpen: 0 });
    to(at + 0.4, 0.3, { eyeOpen: waiting.eyeOpen });
  };
  slowBlink(t + 0.75);
  /** The toes lift and slap down; the heel stays put. */
  const tap = (at: number) => {
    to(at, 0.16, { rightToe: 1.5 }, "sine.out");
    to(at + 0.16, 0.09, { rightToe: 0 }, "power2.in");
  };
  [1.4, 1.72, 2.04].forEach((at) => tap(t + at));
  to(t + 2.25, 0.25, { gazeX: 0.9, gazeY: 0.2 }, "power2.out");
  to(t + 2.65, 0.15, { gazeX: 0, gazeY: 0 }, "power2.out");
  slowBlink(t + 2.75);
  to(t + 3.45, 0.35, { stage: 0 }, "power1.in");

  // The first pass skips the empty moment before he steps into view.
  return play(0.6);
}
