import { UP, add, axes, clamp, line, n, scale, screen, type Vec } from "./math";
import type { Kit } from "./kit";
import type { BasePose } from "./pose";
import { HEAD } from "./skeleton";

/** Places the features on the head for the way it is turned. */
export function drawFace(
  { set, show, circle }: Kit,
  p: BasePose,
  centre: Vec,
  nod: number,
) {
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
    // Closed and content, an eye is an upward curve.
    const happy = p.eyeHappy > 0.5;
    show(`${name}Eye`, visible && !happy);
    show(`${name}Happy`, visible && happy);
    show(`${name}Brow`, visible);
    const [x, y] = screen(eye);
    const open = clamp(p.eyeOpen, 0.12, 1);
    set(`${name}Eye`, {
      transform: `translate(${n(x)} ${n(y)}) scale(1 ${n(open * 100) / 100})`,
    });
    set(`${name}Happy`, { transform: `translate(${n(x)} ${n(y)})` });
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

  // The cap is one piece: the brim is drawn on a level head, then the whole
  // cap nods with it, so the crown and brim can never come apart.
  const [hx, hy] = screen(centre);
  const roll = (nod * 180 * forward[0]) / Math.PI;
  const drop = Math.sin(nod) * front * 12;
  set("cap", {
    transform: `translate(${n(hx)} ${n(hy + drop)}) rotate(${n(roll)})`,
  });
  /** A point on a level head, seen from its centre. */
  const level = (side: number, up: number, ahead: number) => {
    const [x, y] = screen(
      add(centre, scale(right, side), scale(UP, up), scale(forward, ahead)),
    );
    return [x - hx, y - hy];
  };
  // Worn pushed back from the front, so the brows are never covered.
  const from = level(-17, 11.5 + front, 12);
  const to = level(17, 11.5 + front, 12);
  const tip = level(0, 11.5 + front * 5, HEAD + 11);
  const control = [0, 1].map((i) => n(2 * tip[i] - (from[i] + to[i]) / 2));
  set("brim", {
    d: `M${from.map(n).join(" ")}Q${control.join(" ")} ${to.map(n).join(" ")}Z`,
  });
  // Facing away, the brim is hidden behind the head.
  show("brim", forward[2] > -0.35);
}
