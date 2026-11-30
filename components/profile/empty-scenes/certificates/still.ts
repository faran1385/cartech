import { createRig } from "@/components/character/rig";
import { readyPose } from "./pose";
import { certificatesRig } from "./rig";

/** The still picture, for people who ask for less motion. */
export function drawStill(svg: Element) {
  createRig(svg, certificatesRig)(readyPose());
}
