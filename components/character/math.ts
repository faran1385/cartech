/* Points in the character's small 3D world, and how they land on the screen. */

export type Vec = [number, number, number];
export type Side = -1 | 1;

export const FLOOR = 196;
/** How much the floor is seen from above: depth shows as a little height. */
const DEPTH = 0.18;
export const UP: Vec = [0, 1, 0];

export const add = (...vectors: Vec[]): Vec =>
  vectors.reduce((sum, v) => [sum[0] + v[0], sum[1] + v[1], sum[2] + v[2]]);
export const scale = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k, v[2] * k];
export const sub = (a: Vec, b: Vec) => add(a, scale(b, -1));
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const length = (v: Vec) => Math.hypot(...v);
export const unit = (v: Vec) => scale(v, 1 / (length(v) || 1));
export const mix = (a: Vec, b: Vec, t: number) => add(a, scale(sub(b, a), t));
export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
export const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** Forward and right-hand directions of something facing yaw. */
export function axes(yaw: number) {
  const a = rad(yaw);
  return {
    forward: [Math.sin(a), 0, Math.cos(a)] as Vec,
    right: [-Math.cos(a), 0, Math.sin(a)] as Vec,
  };
}

/** The middle joint and the end of a limb of two equal bones. */
export function solve(root: Vec, target: Vec, bone: number, pole: Vec) {
  const to = sub(target, root);
  const distance = clamp(length(to), 1, bone * 2 - 0.01);
  const along = unit(to);
  // The joint bends towards the pole.
  const out = unit(sub(pole, scale(along, dot(pole, along))));
  const half = distance / 2;
  const bend = Math.sqrt(bone * bone - half * half);
  return {
    joint: add(root, scale(along, half), scale(out, bend)),
    end: add(root, scale(along, distance)),
  };
}

export const screen = ([x, y, z]: Vec): [number, number] => [
  x,
  FLOOR - y + z * DEPTH,
];
export const n = (value: number) => Math.round(value * 10) / 10;
export const point = (v: Vec) => screen(v).map(n).join(" ");
export const line = (...points: Vec[]) => `M${points.map(point).join("L")}`;
