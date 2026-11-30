/* The frame, the hammer and the nail, and the hands that work with them. */
import {
  FLOOR,
  UP,
  add,
  mix,
  n,
  rad,
  scale,
  screen,
  type Vec,
} from "@/components/character/math";
import type { SceneRig } from "@/components/character/rig";
import { NAIL, type CertificatesPose } from "./pose";

/** From the hand to the hammer's head. */
const HANDLE = 18;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A point of the frame, however it is turned: x and y as in its drawing. */
function onFrame(p: CertificatesPose, x: number, y: number): [number, number] {
  const turn = rad(p.frameAngle);
  return [
    p.hangX + x * Math.cos(turn) - y * Math.sin(turn),
    p.hangY - (x * Math.sin(turn) + y * Math.cos(turn)),
  ];
}

/** The corner he pushes to set it straight: top, on his side. */
const corner = (p: CertificatesPose) => onFrame(p, -34, 14);

export const certificatesRig: SceneRig<CertificatesPose> = {
  hands(p, { target, pole }, context) {
    const { name, side, shoulder, head, hips, forward, right, upper } = context;
    /** A point seen from a shoulder: ahead, up and out to that arm's side. */
    const from = (
      origin: Vec,
      ahead: number,
      up: number,
      out: number,
      of: -1 | 1 = side,
    ) =>
      add(origin, scale(forward, ahead), scale(UP, up), scale(right, of * out));
    let to = target;
    let elbow = pole;
    const reach = (point: Vec, amount: number) => {
      to = mix(to, point, amount);
    };

    if (name === "left") {
      reach([...onFrame(p, -28, 36), -12], p.leftFrame);
      reach([NAIL.x - 10, NAIL.height - 5, -6], p.leftNail);
      // Snatched back and flapped about.
      reach(from(shoulder, 24, -8 + p.shakeY * 11, 10), p.leftShake);
      reach(add(head, scale(forward, 25), [0, -20, 0]), p.leftBlow);
    } else {
      reach([...onFrame(p, -32, 58), 14], p.rightFrame);
      // Cocked back, then down onto the nail.
      reach(
        mix(
          [NAIL.x - 28 + p.big * 3, NAIL.height - 2 + p.big * 20, 12],
          [NAIL.x - 20 - p.miss * 3, NAIL.height - 6 - p.miss * 5, 8],
          p.strike,
        ),
        p.rightSwing,
      );
      const [cx, cy] = corner(p);
      reach([cx - 8, cy - 5, 12], p.rightPoint);
      // A fist raised in front of the shoulder, elbow down.
      reach(from(shoulder, 14, -3, 17), p.rightFist);
      elbow = mix(
        elbow,
        add(scale(right, 0.7), scale(forward, 0.2), [0, -1, 0]),
        p.rightFist,
      );
    }

    // Hands on hips, elbows out.
    const onHips = p[`${name}Hips`];
    reach(add(hips, scale(right, side * 15), [0, 10, 0]), onHips);
    elbow = mix(elbow, add(scale(right, side), scale(forward, -0.3)), onHips);

    reach(from(shoulder, 20, -21, -13), p[`${name}Across`]);
    // The free hand slides up the other forearm, taking the sleeve with it.
    const other = side === 1 ? -1 : 1;
    const its = upper(other * 15, 34 + p.shoulders);
    reach(
      mix(
        from(its, 24, -17, -12, other),
        from(its, 6, -22, 8, other),
        p[`${name}RollAt`],
      ),
      p[`${name}Roll`],
    );

    return { target: to, pole: elbow };
  },

  armOnTop: (p) => {
    if (p.leftRoll > 0.5) return "left";
    if (p.rightRoll > 0.5) return "right";
  },

  draw(p, body, { set, show }) {
    set("frame", {
      transform: `translate(${n(p.hangX)} ${n(FLOOR - p.hangY)}) rotate(${n(p.frameAngle)})`,
    });
    set("ghost", { opacity: n(p.ghost) });

    // The nail goes further into the wall with each good hit.
    const out = 1 - p.nailIn * 0.65;
    const [wx, wy] = [NAIL.x + 1, FLOOR - NAIL.height];
    const [tx, ty] = [wx - 10 * out, wy - 8 * out];
    show("nail", p.nail > 0.5);
    set("nail", {
      d: `M${wx} ${wy}L${n(tx)} ${n(ty)}M${n(tx - 3)} ${n(ty + 3.5)}L${n(tx + 3)} ${n(ty - 3.5)}`,
    });
    set("ping", {
      opacity: n(p.ping),
      transform: `translate(${n(tx)} ${n(ty)}) scale(${n((0.7 + p.ping * 0.3) * 100) / 100})`,
    });

    // The hammer turns in the swing, and lies flat once dropped.
    const [hx, hy] = screen(body.arms.right.hand);
    const swinging = lerp(76 + p.big * 18, 40, p.strike);
    const held = Math.min(1, Math.max(0, p.hammerHeld));
    const x = lerp(p.hammerX, hx, held);
    const y = lerp(FLOOR - p.hammerY, hy, held);
    const angle = lerp(p.hammerAngle, lerp(-62, swinging, p.rightSwing), held);
    set("hammer", {
      transform: `translate(${n(x)} ${n(y)}) rotate(${n(-angle)})`,
    });
    set("handle", { d: `M-3 0H${HANDLE}` });
    show("hammerBack", p.hammerFront <= 0.5);
    show("hammerFront", p.hammerFront > 0.5);

    // A finger reaches from the hand to the corner it pushes.
    const [cx, cy] = corner(p);
    show("finger", p.rightPoint > 0.85);
    set("finger", {
      d: `M${n(hx + 3)} ${n(hy - 2)}L${n(cx - 1)} ${n(FLOOR - cy + 1)}`,
    });

    const [lx, ly] = screen(body.arms.left.hand);
    set("ouch", {
      opacity: n(p.ouch),
      transform: `translate(${n(lx)} ${n(ly)}) scale(${n((0.7 + p.ouch * 0.35) * 100) / 100})`,
    });

    set("stage", { opacity: n(p.stage * 100) / 100 });
  },
};
