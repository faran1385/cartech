/* The box, the torch and the note, and the hands that work with them. */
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
import {
  BOX,
  FLAP_ANGLE,
  SLOT,
  flapHandle,
  type SuggestionPose,
} from "./pose";
import { PUFFS } from "./props";

const round = (value: number, places = 100) =>
  Math.round(value * places) / places;

export const suggestionRig: SceneRig<SuggestionPose> = {
  hands(p, { target, pole }, context) {
    const { name, side, shoulder, hips, forward, right } = context;
    /** A point seen from a shoulder: ahead, up and out to that arm's side. */
    const from = (ahead: number, up: number, out: number): Vec =>
      add(
        shoulder,
        scale(forward, ahead),
        scale(UP, up),
        scale(right, side * out),
      );
    let to = target;
    let elbow = pole;
    const reach = (point: Vec, amount: number) => {
      to = mix(to, point, amount);
    };

    if (name === "left") {
      // The torch hand: carried low, held up to the box, or lighting the slot.
      reach(from(12, -30, 6), p.leftCarry);
      reach([BOX.x - 42, BOX.height + 12, -8], p.leftAim);
      reach([BOX.x - 58, BOX.height + 64, -4], p.leftSpot);
    } else {
      // The working hand: the flap's handle, his back pocket, then the note.
      const [handleX, handleY] = flapHandle(p.flap);
      reach([handleX, handleY, 8], p.rightFlap);
      reach(
        add(hips, scale(forward, -10), [0, 6, 0], scale(right, side * 12)),
        p.rightPocket,
      );
      reach([p.noteHandX, p.noteHandY, 8], p.rightNote);
      // Hand on the hip, elbow out.
      reach(add(hips, scale(right, side * 15), [0, 10, 0]), p.rightHips);
      elbow = mix(
        elbow,
        add(scale(right, side), scale(forward, -0.3)),
        p.rightHips,
      );
    }

    return { target: to, pole: elbow };
  },

  draw(p, body, { set, show }) {
    // The box hops and squashes from its bottom edge.
    set("box", {
      transform: `translate(${BOX.x} ${round(FLOOR - BOX.height + 30 - p.boxHop, 10)}) scale(${round(1 + p.boxSquash * 0.5)} ${round(1 - p.boxSquash)}) translate(0 -30)`,
    });
    // The flap hinges at the bottom: from the front it only gets shorter.
    const turn = rad(Math.min(p.flap, 1.1) * FLAP_ANGLE);
    set("flap", {
      transform: `translate(0 26) scale(1 ${round(Math.cos(turn), 1000)})`,
    });
    set("web", { transform: `rotate(${round(p.web)} -26 -23)` });

    // Once posted, the note drops down inside and settles at the bottom.
    const fall = Math.min(1, Math.max(0, p.drop));
    show("inside", p.drop >= 0);
    set("inside", {
      transform: `translate(${round(-6 + (1 - fall) * 4, 10)} ${round(-14 + 28 * fall, 10)}) rotate(${round(-10 + 10 * fall, 10)})`,
    });

    // Dust drifts out of the opening, towards him, and thins as it goes.
    const age = Math.min(1, Math.max(0, p.dust));
    for (let i = 0; i < PUFFS; i += 1) {
      const x = BOX.x - 8 - (6 + i * 7) * age + Math.sin(i * 2 + age * 6) * 3;
      const y = FLOOR - BOX.height - (10 + (i % 3) * 8) * age - 2;
      set(`dust${i}`, {
        cx: round(x, 10),
        cy: round(y, 10),
        r: round(2.5 + age * (3 + (i % 2) * 2), 10),
        opacity: round(Math.sin(Math.PI * age)),
      });
    }

    // The torch is in his left hand and turns with it; the beam goes with it.
    const [hx, hy] = screen(body.arms.left.hand);
    set("torch", {
      transform: `translate(${n(hx)} ${n(hy)}) rotate(${n(-p.torchAngle)})`,
    });
    set("beam", { opacity: round(p.torchOn * 0.3) });

    // The note is held by the top, in his right hand.
    const [nx, ny] = screen(body.arms.right.hand);
    show("note", p.noteShown > 0.5);
    set("note", { transform: `translate(${n(nx)} ${n(ny + 1)})` });

    set("ping", {
      opacity: round(p.ping),
      transform: `translate(${SLOT.x} ${FLOOR - SLOT.height - 2}) scale(${round(0.7 + p.ping * 0.3)})`,
    });

    set("stage", { opacity: round(p.stage) });
  },
};
