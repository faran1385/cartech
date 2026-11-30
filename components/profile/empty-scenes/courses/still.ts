import { createRig } from "@/components/character/rig";
import { waitPose } from "./pose";
import { coursesRig } from "./rig";

/** The still picture, for people who ask for less motion. */
export function drawStill(svg: Element) {
  createRig(svg, coursesRig)(waitPose());
}
