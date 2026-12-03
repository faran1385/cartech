import { createRig } from "@/components/character/rig";
import { invitingPose } from "./pose";
import { suggestionRig } from "./rig";

/** The still picture, for people who ask for less motion. */
export function drawStill(svg: Element) {
  createRig(svg, suggestionRig)(invitingPose());
}
