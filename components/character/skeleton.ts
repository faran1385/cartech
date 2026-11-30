/*
 * A small 3D skeleton drawn as flat SVG. Joints are placed in space and limbs
 * are solved with two-bone inverse kinematics, so planted feet stay planted and
 * a hand that holds something stays on it.
 */
import {
  UP,
  add,
  axes,
  length,
  mix,
  rad,
  scale,
  solve,
  sub,
  type Side,
  type Vec,
} from "./math";
import { HIP, type BasePose } from "./pose";

export const HEAD = 21;
const THIGH = 26;
const ANKLE = 5;
const ARM = 24;

/** Where a hand should go, and which way its elbow should point. */
export type Hand = { target: Vec; pole: Vec };

export type HandContext = {
  name: "left" | "right";
  side: Side;
  shoulder: Vec;
  head: Vec;
  hips: Vec;
  forward: Vec;
  right: Vec;
  /** A point on the upper body: to its right, above the hips and ahead. */
  upper: (side: number, up: number, ahead?: number) => Vec;
};

/** Lets a scene move a hand to one of its own props. */
export type HandHook<P extends BasePose> = (
  pose: P,
  hand: Hand,
  context: HandContext,
) => Hand;

/** Where every joint is for a pose. */
export function skeleton<P extends BasePose>(p: P, hands?: HandHook<P>) {
  const { forward, right } = axes(p.yaw);
  const hips: Vec = [p.x, HIP + p.y, 0];
  const body = (side: number, up: number, ahead: number) =>
    add(hips, scale(right, side), scale(UP, up), scale(forward, ahead));
  const bend = rad(p.pitch);
  /** A point on the upper body, which bends at the hips. */
  const upper = (side: number, up: number, ahead = 0) =>
    body(
      side,
      up * Math.cos(bend) - ahead * Math.sin(bend),
      up * Math.sin(bend) + ahead * Math.cos(bend),
    );

  const nod = rad(p.pitch * 0.45 + p.headPitch);
  const neck = upper(0, 40 + p.shoulders * 0.3);
  const head = add(
    neck,
    scale(UP, Math.cos(nod) * 23),
    scale(forward, Math.sin(nod) * 23),
  );

  const leg = (side: Side) => {
    const name = side < 0 ? "left" : "right";
    const foot: Vec = [p[`${name}X`], ANKLE + p[`${name}Y`], p[`${name}Z`]];
    const toes = axes(p[`${name}Yaw`]).forward;
    const hip = body(side * 8, 0, 0);
    const solved = solve(hip, foot, THIGH, toes);
    return {
      hip,
      knee: solved.joint,
      ankle: solved.end,
      heel: add(solved.end, scale(toes, -2)),
      toe: add(solved.end, scale(toes, 10), [0, -1 + p[`${name}Toe`] * 7, 0]),
      /** How far the foot is from where it was asked to be. */
      miss: length(sub(solved.end, foot)),
    };
  };

  const arm = (side: Side) => {
    const name = side < 0 ? "left" : "right";
    const shoulder = upper(side * 15, 34 + p.shoulders);
    const out = (reach: number, height: number, ahead: number) =>
      add(
        shoulder,
        scale(right, side * reach),
        scale(UP, height),
        scale(forward, ahead),
      );
    // The free arm swings against the opposite leg.
    const swing = -side * p.swing;

    let target = out(6, -44 + Math.abs(swing) * 3, 3 + swing * 15);
    // Startled: one hand flies up in front, the other behind, to read side on.
    target = mix(target, out(24, 9, -side * 25), p[`${name}Fling`]);
    target = mix(target, out(31, -17, 13), p[`${name}Shrug`]);

    const shrug = p[`${name}Shrug`];
    const pole = add(
      scale(forward, shrug - 1),
      scale(right, side * (0.5 + shrug)),
      [0, -0.4 - shrug * 0.8, 0],
    );
    const hand = { target, pole };
    const wanted = hands
      ? hands(p, hand, {
          name,
          side,
          shoulder,
          head,
          hips,
          forward,
          right,
          upper,
        })
      : hand;
    const solved = solve(shoulder, wanted.target, ARM, wanted.pole);
    return {
      shoulder,
      elbow: solved.joint,
      hand: solved.end,
      miss: length(sub(solved.end, wanted.target)),
    };
  };

  return {
    upper,
    neck,
    head,
    nod,
    legs: { left: leg(-1), right: leg(1) },
    arms: { left: arm(-1), right: arm(1) },
  };
}

export type Body = ReturnType<typeof skeleton>;
