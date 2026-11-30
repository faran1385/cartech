import { basePose, stance, type BasePose } from "@/components/character/pose";

/** How far behind (or ahead of) the hips the cart's handle is held. */
export const HANDLE_REACH = 36;
/** Where the character stops, which centres the whole group. */
export const STOP_X = 270;
/** He steps clear of the cart to face you. */
export const FRONT_X = STOP_X + 25;

/** Where the feet go when he faces you. */
export const frontStance = (side: -1 | 1) =>
  stance(FRONT_X, side * 12, side, 1, 11);

/** Walking in: facing right, pulling the cart. */
export function startPose(x: number) {
  return {
    ...basePose(x, 90),
    pitch: 9,
    // Hands: drawn into the cart, or onto its handle (0 to 1)
    leftReach: 0,
    leftGrip: 0,
    rightReach: 0,
    rightGrip: 1,
    /** The rummaging hand's place inside the cart. */
    reachX: 0,
    reachY: 0,
    // Cart: the handle's position; its wheels turn with it
    cartX: x - HANDLE_REACH,
    cartTilt: 0,
    // The outline of what should be in it
    ghost: 0,
    ghostLift: 0,
  };
}

export type BasketPose = BasePose & ReturnType<typeof startPose>;

export function shrugPose(): BasketPose {
  const left = frontStance(-1);
  const right = frontStance(1);

  return {
    ...startPose(FRONT_X),
    cartX: STOP_X - HANDLE_REACH,
    yaw: 0,
    pitch: 0,
    shoulders: 8,
    headTilt: 11,
    headPitch: -4,
    leftX: left.x,
    leftZ: left.z,
    leftYaw: -22,
    rightX: right.x,
    rightZ: right.z,
    rightYaw: 22,
    leftShrug: 1,
    rightShrug: 1,
    rightGrip: 0,
    brow: 0.9,
    worry: 0.8,
    browSkew: 0.4,
    mouthWidth: 11,
    mouthCurve: -0.8,
    mouthSlant: 1.2,
    question: 1,
    questionScale: 1,
    questionLift: 4,
  };
}
