import { createRig } from "@/components/character/rig";
import { MAILBOX_X, STOP_X, startPose } from "./pose";
import { mailboxRig } from "./rig";

/** A quiet still: the character points out the empty mailbox. */
export function drawStill(svg: Element) {
  const pose = {
    ...startPose(STOP_X),
    yaw: 0,
    point: 1,
    door: 0.65,
    stage: 1,
    headYaw: -4,
    eyeWide: 0.25,
    gazeX: 0.7,
    rightX: STOP_X + 7,
    leftX: STOP_X - 7,
  };
  void MAILBOX_X;
  createRig(svg, mailboxRig)(pose);
}
