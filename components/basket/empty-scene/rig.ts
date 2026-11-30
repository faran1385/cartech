/* The cart: where it is, and the hands that hold it or search it. */
import {
  FLOOR,
  add,
  clamp,
  mix,
  n,
  type Vec,
} from "@/components/character/math";
import type { SceneRig } from "@/components/character/rig";
import type { BasketPose } from "./pose";

export const HANDLE_HEIGHT = 74;
const WHEEL = 8;

export const cartRig: SceneRig<BasketPose> = {
  hands(p, { target, pole }, { name, side, shoulder }) {
    // Into the cart: over the rim, not through its side.
    const reach = p[`${name}Reach`];
    let to = mix(
      target,
      [p.cartX - 29 + p.reachX, 50 + p.reachY, side * 6],
      reach,
    );
    to = add(to, [0, Math.sin(Math.PI * clamp(reach, 0, 1)) * 22, 0]);
    const handle: Vec = [p.cartX, HANDLE_HEIGHT, clamp(shoulder[2], -11, 11)];
    return { target: mix(to, handle, p[`${name}Grip`]), pole };
  },

  draw(p, _body, { set }) {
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
  },
};
