import { basePose } from "@/components/character/pose";

export const MAILBOX_X = 316;
export const STOP_X = 244;
export const STEPS_IN = 7;
export const STEPS_OUT = 10;

export function startPose(x: number) {
  return {
    ...basePose(x, 90),
    pitch: 5,
    reach: 0,
    point: 0,
    door: 0,
    stage: 0,
  };
}

export type CommentPose = ReturnType<typeof startPose>;
