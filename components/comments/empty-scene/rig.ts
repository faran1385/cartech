import {
  FLOOR,
  add,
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
    target = mix(target, [MAILBOX_X - 37, FLOOR - 84, 8], p.reach);
    target = mix(target, [MAILBOX_X - 26, FLOOR - 95, 8], p.point);
    return { ...hand, target };
  },

  draw(p, body, { set }) {
    set("mailDoor", {
      transform: `rotate(${n(-72 * p.door)} 286 ${n(FLOOR - 94)})`,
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
