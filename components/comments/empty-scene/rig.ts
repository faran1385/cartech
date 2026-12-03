import {
  FLOOR,
  mix,
  n,
  screen,
  type Vec,
} from "@/components/character/math";
import type { SceneRig } from "@/components/character/rig";
import { MAILBOX_X, type CommentPose } from "./pose";

export const mailboxRig: SceneRig<CommentPose> = {
  hands(p, hand, { name }) {
    if (name !== "right") return hand;

    let target: Vec = hand.target;
    // The mailbox is approached from the left: reach for the metal catch.
    target = mix(target, [MAILBOX_X - 37, FLOOR - 84, 8], p.reach);
    target = mix(target, [MAILBOX_X - 26, FLOOR - 95, 8], p.point);
    return { ...hand, target };
  },

  draw(p, body, { set }) {
    // The arched front hatch folds down and away from its bottom hinge.
    set("mailDoor", {
      transform: `rotate(${n(-76 * p.door)} 307 ${n(FLOOR - 64)})`,
    });
    set("mailInside", { opacity: n(p.door) });
    set("stage", { opacity: n(p.stage) });

    const [x, y] = screen(body.arms.right.hand);
    set("pointFinger", {
      opacity: n(p.point),
      d: `M${n(x + 2)} ${n(y - 1)}l8 -2l4 -5`,
    });
  },
};
