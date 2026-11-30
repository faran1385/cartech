/*
 * A small 3D skeleton drawn as flat SVG. Joints are placed in space, limbs are
 * solved with two-bone inverse kinematics (so planted feet stay planted and a
 * holding hand stays on the handle), and the result is projected straight onto
 * the screen. That is what lets the character really turn around.
 */
import { HIP, type Pose } from "./pose";

type Vec = [number, number, number];
type Side = -1 | 1;

export const FLOOR = 196;
/** How much the floor is seen from above: depth shows as a little height. */
const DEPTH = 0.18;
const HEAD = 21;
const THIGH = 26;
const ANKLE = 5;
const ARM = 24;
export const HANDLE_HEIGHT = 74;
const WHEEL = 8;

const add = (...vectors: Vec[]): Vec =>
  vectors.reduce((sum, v) => [sum[0] + v[0], sum[1] + v[1], sum[2] + v[2]]);
const scale = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k, v[2] * k];
const sub = (a: Vec, b: Vec) => add(a, scale(b, -1));
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (v: Vec) => Math.hypot(...v);
const unit = (v: Vec) => scale(v, 1 / (length(v) || 1));
const mix = (a: Vec, b: Vec, t: number) => add(a, scale(sub(b, a), t));
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const UP: Vec = [0, 1, 0];

/** Forward and right-hand directions of something facing yaw. */
function axes(yaw: number) {
  const a = rad(yaw);
  return {
    forward: [Math.sin(a), 0, Math.cos(a)] as Vec,
    right: [-Math.cos(a), 0, Math.sin(a)] as Vec,
  };
}

/** The middle joint and the end of a limb of two equal bones. */
function solve(root: Vec, target: Vec, bone: number, pole: Vec) {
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

/** Where every joint is for a pose. */
export function skeleton(p: Pose) {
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
      toe: add(solved.end, scale(toes, 10), [0, -1, 0]),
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
    // Into the cart: over the rim, not through its side.
    const reach = p[`${name}Reach`];
    target = mix(
      target,
      [p.cartX - 29 + p.reachX, 50 + p.reachY, side * 6],
      reach,
    );
    target = add(target, [0, Math.sin(Math.PI * clamp(reach, 0, 1)) * 22, 0]);
    const grip = p[`${name}Grip`];
    const handle: Vec = [p.cartX, HANDLE_HEIGHT, clamp(shoulder[2], -11, 11)];
    target = mix(target, handle, grip);

    const shrug = p[`${name}Shrug`];
    const pole = add(
      scale(forward, shrug - 1),
      scale(right, side * (0.5 + shrug)),
      [0, -0.4 - shrug * 0.8, 0],
    );
    const solved = solve(shoulder, target, ARM, pole);
    return {
      shoulder,
      elbow: solved.joint,
      hand: solved.end,
      miss: length(sub(solved.end, target)),
    };
  };

  const nod = rad(p.pitch * 0.45 + p.headPitch);
  const neck = upper(0, 40 + p.shoulders * 0.3);
  const head = add(
    neck,
    scale(UP, Math.cos(nod) * 23),
    scale(forward, Math.sin(nod) * 23),
  );

  return {
    upper,
    neck,
    head,
    nod,
    legs: { left: leg(-1), right: leg(1) },
    arms: { left: arm(-1), right: arm(1) },
  };
}

const screen = ([x, y, z]: Vec): [number, number] => [x, FLOOR - y + z * DEPTH];
const n = (value: number) => Math.round(value * 10) / 10;
const point = (v: Vec) => screen(v).map(n).join(" ");
const line = (...points: Vec[]) => `M${points.map(point).join("L")}`;

/** Draws poses into the markup of <SceneDrawing />. */
export function createRig(svg: Element) {
  const found = new Map<string, Element[]>();
  /** Every element marked data-p="name". */
  const parts = (name: string) => {
    let list = found.get(name);
    if (!list) {
      list = [...svg.querySelectorAll(`[data-p="${name}"]`)];
      found.set(name, list);
    }
    return list;
  };
  const set = (name: string, values: Record<string, string | number>) => {
    for (const element of parts(name)) {
      for (const [key, value] of Object.entries(values)) {
        element.setAttribute(key, String(value));
      }
    }
  };
  const show = (name: string, visible: boolean) =>
    set(name, { display: visible ? "inline" : "none" });
  const circle = (name: string, v: Vec, r?: number) => {
    const [cx, cy] = screen(v);
    set(name, { cx: n(cx), cy: n(cy), ...(r === undefined ? {} : { r }) });
  };

  let order = "";
  /** Puts nearer parts of the body in front. */
  function stack(names: string[]) {
    if (names.join() === order) return;
    order = names.join();
    for (const name of names) {
      const element = parts(name)[0];
      element.parentNode?.appendChild(element);
    }
  }

  function face(p: Pose, centre: Vec, nod: number) {
    // The head never turns further than side on, so the face stays readable.
    const { forward, right } = axes(clamp(p.yaw + p.headYaw, -100, 100));
    /** A point on the head: side, up and ahead of its centre. */
    const on = (side: number, up: number, ahead: number): Vec =>
      add(
        centre,
        scale(right, side),
        scale(UP, up * Math.cos(nod) - ahead * Math.sin(nod)),
        scale(forward, up * Math.sin(nod) + ahead * Math.cos(nod)),
      );
    /** 1 when the face is towards the viewer, 0 in profile. */
    const front = clamp(forward[2], 0, 1);
    const depth = (v: Vec) => v[2] - centre[2];

    for (const side of [-1, 1] as const) {
      const name = side < 0 ? "left" : "right";
      const eye = on(side * 7.5, -3, HEAD * 0.74);
      const visible = depth(eye) > -3;
      show(`${name}Eye`, visible);
      show(`${name}Brow`, visible);
      const [x, y] = screen(eye);
      const open = clamp(p.eyeOpen, 0.12, 1);
      set(`${name}Eye`, {
        transform: `translate(${n(x)} ${n(y)}) scale(1 ${n(open * 100) / 100})`,
      });
      const lift = p.brow * 3 + (side > 0 ? p.browSkew * 2.5 : 0);
      set(`${name}Brow`, {
        d: line(
          on(side * 3.5, 5 + lift + p.worry * 2.5, HEAD * 0.8),
          on(side * 11.5, 3.8 + lift - p.worry, HEAD * 0.64),
        ),
      });
      // Ears show from the front only: side on, one would read as an eye.
      circle(`${name}Ear`, on(side * HEAD, -4, 0));
      show(`${name}Ear`, forward[2] > 0.75);
    }

    const white = 2.8 + p.eyeWide * 3.4;
    set("eyeWhite", { r: n(white), opacity: p.eyeWide > 0.05 ? 1 : 0 });
    const room = Math.max(0, white - 2.8);
    set("pupil", {
      r: n(2.8 - p.eyeWide * 0.5),
      cx: n(p.gazeX * (room + 0.8)),
      cy: n(p.gazeY * (room + 0.8)),
    });

    const nose = on(0, -8, HEAD);
    show("nose", depth(nose) > -4);
    circle("nose", nose);

    const mouth = on(0, -13.5, HEAD * 0.8);
    show("mouth", depth(mouth) > HEAD * 0.25);
    const [mx, my] = screen(mouth);
    const half = (p.mouthWidth / 2) * (0.45 + front * 0.55);
    const corner = -p.mouthCurve * 2.2;
    const middle = p.mouthCurve * 2.2;
    const open = p.mouthOpen;
    set("mouth", {
      d:
        `M${n(mx - half)} ${n(my + corner + p.mouthSlant)}` +
        `Q${n(mx)} ${n(my + middle - open)} ${n(mx + half)} ${n(my + corner - p.mouthSlant)}` +
        `Q${n(mx)} ${n(my + middle + open)} ${n(mx - half)} ${n(my + corner + p.mouthSlant)}Z`,
    });

    // The cap: its crown rolls with the nod, its brim points where he looks.
    const [hx, hy] = screen(centre);
    const roll = (nod * 180 * forward[0]) / Math.PI;
    const drop = Math.sin(nod) * front * 5;
    set("crown", {
      transform: `translate(${n(hx)} ${n(hy + drop)}) rotate(${n(roll)})`,
    });
    // Worn pushed back from the front, so the brows are never covered.
    const peak = 11.5 + front * 5;
    const from = screen(on(-17, 11.5 + front, 12));
    const to = screen(on(17, 11.5 + front, 12));
    const tip = screen(on(0, peak, HEAD + 11));
    const control = [0, 1].map((i) => n(2 * tip[i] - (from[i] + to[i]) / 2));
    set("brim", {
      d: `M${from.map(n).join(" ")}Q${control.join(" ")} ${to.map(n).join(" ")}`,
    });
    // Facing away, the brim is hidden behind the head.
    show("brim", forward[2] > -0.35);
  }

  return function draw(p: Pose) {
    const body = skeleton(p);
    const { upper, head, neck, legs, arms } = body;

    for (const name of ["left", "right"] as const) {
      const leg = legs[name];
      set(`${name}Leg`, { d: line(leg.hip, leg.knee, leg.ankle) });
      set(`${name}Shoe`, { d: line(leg.heel, leg.toe) });
      const arm = arms[name];
      set(`${name}Arm`, { d: line(arm.shoulder, arm.elbow, arm.hand) });
      circle(`${name}Hand`, arm.hand);
      // In a shrug the hand opens, palm up, with the thumb showing.
      const open = clamp(p[`${name}Shrug`], 0, 1);
      const side = name === "left" ? -1 : 1;
      const out = Math.sign(arm.hand[0] - arm.shoulder[0]) || side;
      const [hx, hy] = screen(arm.hand);
      set(`${name}Palm`, {
        cx: n(hx + out * open * 2),
        cy: n(hy),
        rx: n(6 + open * 3),
        ry: n(6 - open * 2),
        transform: `rotate(${n(-out * open * 14)} ${n(hx)} ${n(hy)})`,
      });
      circle(`${name}Thumb`, add(arm.hand, [-out * 2, 5 * open, 0]));
      set(`${name}Thumb`, { opacity: open > 0.5 ? 1 : 0 });
    }

    const shirt = [
      upper(-13, 33 + p.shoulders),
      upper(13, 33 + p.shoulders),
      upper(8, 4),
      upper(-8, 4),
    ];
    set("shirt", { d: `${line(...shirt)}Z` });
    const pants = [upper(-9, 15), upper(9, 15), upper(8, 2), upper(-8, 2)];
    set("pants", { d: `${line(...pants)}Z` });
    const { forward } = axes(p.yaw);
    for (const side of [-1, 1] as const) {
      const name = side < 0 ? "left" : "right";
      const from = upper(side * 7, 16, 10);
      const to = upper(side * 10, 32 + p.shoulders, 8);
      set(`${name}Strap`, { d: line(from, to) });
      show(`${name}Strap`, forward[2] > -0.2);
    }

    face(p, head, body.nod);
    const [nx, ny] = screen(neck);
    set("head", { transform: `rotate(${n(p.headTilt)} ${n(nx)} ${n(ny)})` });
    circle("skull", head);

    const chest = upper(0, 22)[2];
    const depth = (name: "left" | "right") =>
      (arms[name].elbow[2] + arms[name].hand[2]) / 2;
    const sides = (["left", "right"] as const).toSorted(
      (a, b) => depth(a) - depth(b),
    );
    const behind = sides.filter((name) => depth(name) < chest - 4);
    stack([
      ...behind.map((name) => `${name}ArmGroup`),
      ...(["left", "right"] as const)
        .toSorted((a, b) => legs[a].knee[2] - legs[b].knee[2])
        .map((name) => `${name}LegGroup`),
      "torso",
      "head",
      ...sides
        .filter((name) => !behind.includes(name))
        .map((name) => `${name}ArmGroup`),
    ]);

    // Shadows shrink as he leaves the floor.
    const air = Math.max(0, Math.min(p.leftY, p.rightY));
    set("shadow", {
      cx: n(p.x),
      rx: n(26 - air * 0.5),
      opacity: n(1 - air * 0.03),
    });

    // The cart rolls without slipping, and rocks about its rear wheel.
    set("cart", {
      transform: `translate(${n(p.cartX)} ${FLOOR}) rotate(${n(p.cartTilt)} -18 0)`,
    });
    set("cartShadow", { cx: n(p.cartX - 46) });
    const turn = n(((p.cartX / WHEEL) * 180) / Math.PI);
    set("spokes", { transform: `rotate(${turn})` });
    set("ghost", {
      opacity: n(p.ghost),
      transform: `translate(-46 ${n(-52 - p.ghostLift)})`,
    });

    const [x, y] = screen(head);
    set("shock", {
      opacity: n(p.shock),
      transform: `translate(${n(x)} ${n(y)}) scale(${n(p.shockScale * 100) / 100})`,
    });
    set("question", {
      opacity: n(p.question),
      transform: `translate(${n(x + 34)} ${n(y - 22 - p.questionLift)}) scale(${n(p.questionScale * 100) / 100})`,
    });
  };
}
