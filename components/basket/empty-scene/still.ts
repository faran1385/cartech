import { createRig } from "@/components/character/rig";
import { shrugPose } from "./pose";
import { cartRig } from "./rig";

/** The still picture, for people who ask for less motion: the shrug. */
export function drawStill(svg: Element) {
  createRig(svg, cartRig)(shrugPose());
}
