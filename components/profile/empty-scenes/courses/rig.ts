/* The stool, the screen, the remote and the plug, and the hands that use them. */
import {
  FLOOR,
  UP,
  add,
  clamp,
  mix,
  n,
  rad,
  scale,
  screen,
  type Vec,
} from "@/components/character/math";
import type { SceneRig } from "@/components/character/rig";
import { PLUG, SCREEN_X, STOOL_X, type CoursesPose } from "./pose";

/** Between a free object and one in the hand. */
const between = (
  free: [number, number],
  held: [number, number],
  t: number,
): [number, number] => [
  free[0] + (held[0] - free[0]) * t,
  free[1] + (held[1] - free[1]) * t,
];

export const coursesRig: SceneRig<CoursesPose> = {
  hands(p, { target, pole }, context) {
    const { name, side, shoulder, head, hips, forward, right, upper } = context;
    /** A point seen from the shoulder: ahead, up and out to the side. */
    const from = (origin: Vec, ahead: number, up: number, out = 0) =>
      add(
        origin,
        scale(forward, ahead),
        scale(UP, up),
        scale(right, side * out),
      );
    let to = target;
    let elbow = pole;
    const reach = (point: Vec, amount: number) => {
      to = mix(to, point, amount);
    };

    reach(from(hips, 20, 8, 9), p[`${name}Rest`]);
    reach(upper(side * 3, 17 + side * p.rubPhase * 4, 21), p.rub);

    if (name === "left") {
      reach(from(shoulder, -23, -34, 8), p.leftCarry);
      reach([STOOL_X + 2, 40, -12], p.leftPlace);
    } else {
      reach(from(hips, -2, 6, 13), p.rightPocket);
      reach(
        from(shoulder, 30 + p.press * 13, -13 + p.jolt * 10 + p.press * 2, 3),
        p.rightAim,
      );
      reach(from(shoulder, -17, 23, 10), p.rightToss);
      reach(from(shoulder, -30, 22, 14), p.rightWind);
      reach([SCREEN_X - 50, 84, 8], p.rightStrike);
      reach([PLUG.x - 3, PLUG.height + 8, 10], p.rightDig);
      reach(from(shoulder, 36, -7, 6), p.rightHold);
      // The jaw in his palm, the elbow dropped towards his knee.
      reach(add(head, [-5, -25, 16]), p.rightChin);
      elbow = mix(elbow, [0.2, -1, 0.3], p.rightChin);
    }

    return { target: to, pole: elbow };
  },

  draw(p, body, { set, show }) {
    const [hx, hy] = screen(body.arms.right.hand);
    const [lx, ly] = screen(body.arms.left.hand);

    // The stool hangs from the hand by its seat; its legs cross as it opens.
    const open = clamp(p.stoolOpen, 0, 1.1);
    const half = 3 + open * 13;
    const high = 36 - open * 6;
    const held = clamp(p.stoolHeld, 0, 1);
    const [sx, sy] = between(
      [STOOL_X, FLOOR - p.stoolHeight],
      [lx, ly + high - 1],
      held,
    );
    set("stool", {
      transform: `translate(${n(sx)} ${n(sy)}) rotate(${n(held * p.swing * 7)})`,
    });
    set("stoolLegs", {
      d: `M${n(-half)} 0L${n(half)} ${n(-high)}M${n(half)} 0L${n(-half)} ${n(-high)}`,
    });
    set("stoolSeat", {
      d: `M${n(-half - 2)} ${n(-high)}H${n(half + 2)}`,
    });
    set("stoolShadow", { opacity: n((1 - held) * clamp(open, 0, 1)) });

    // The remote points at the screen in the hand, and spins in the air.
    const remoteHeld = clamp(p.remoteHeld, 0, 1);
    const [rx, ry] = between(
      [p.remoteX, FLOOR - p.remoteY],
      [hx + 5, hy - 2],
      remoteHeld,
    );
    const turn = p.remoteSpin + (74 - p.jolt * 28 - p.remoteSpin) * remoteHeld;
    show("remote", p.remote > 0.5);
    set("remote", {
      transform: `translate(${n(rx)} ${n(ry)}) rotate(${n(turn)})`,
    });
    set("signal", {
      opacity: n(p.signal),
      transform: `translate(${n(rx + 15)} ${n(ry - 3)}) scale(${n((0.6 + p.signal * 0.5) * 100) / 100})`,
    });

    // The cord runs from under the screen, sags to the floor and ends in the
    // plug, wherever that is: lying there, or in his hand.
    const plugHeld = clamp(p.plugHeld, 0, 1);
    const [px, py] = between(
      [p.plugX, FLOOR - p.plugY],
      [hx + 3, hy - 8],
      plugHeld,
    );
    const turned = p.plugTurn * (1 - plugHeld);
    set("plug", {
      transform: `translate(${n(px)} ${n(py)}) rotate(${n(turned)})`,
    });
    // The cord leaves the plug opposite its prongs.
    const ex = px - Math.sin(rad(turned)) * 4;
    const ey = py + Math.cos(rad(turned)) * 4;
    // Where it leaves the screen, which rocks about its foot.
    const rock = rad(p.wobble);
    const ax = SCREEN_X + 20 * Math.cos(rock) + 60 * Math.sin(rock);
    const ay = FLOOR + 20 * Math.sin(rock) - 60 * Math.cos(rock);
    // Pull the middle down far enough that it just rests on the floor.
    const low = (FLOOR + 2 - (ay + ey) / 8) / 0.75;
    set("cord", {
      d: `M${n(ax)} ${n(ay)}C${n(ax)} ${n(low)} ${n(ex + (ax - ex) * 0.35 + p.cableSwing)} ${n(low)} ${n(ex)} ${n(ey)}`,
    });

    // The screen rocks on its foot.
    show("screenBack", p.screenFront <= 0.5);
    show("screenFront", p.screenFront > 0.5);
    set("screen", {
      transform: `translate(${SCREEN_X} ${FLOOR}) rotate(${n(p.wobble)} 0 0)`,
    });
    set("play", { opacity: n(p.play) });
    set("bar", { opacity: n(p.bar) });
    set("hit", { opacity: n(p.hit) });

    set("stage", { opacity: n(p.stage * 100) / 100 });
  },
};
