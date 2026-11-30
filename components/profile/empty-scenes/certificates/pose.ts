import { basePose, stance, type BasePose } from "@/components/character/pose";

/** Where the nail goes into the wall: where the frame will hang. */
export const NAIL = { x: 286, height: 98 };
/** How far below its hanging point the frame stands on the floor. */
export const FRAME_DROP = 64;
/** Where he stands to work, and where he steps back to admire it. */
export const WORK_X = 228;
export const ADMIRE_X = 196;
/** While carried, the frame hangs this far ahead of him and this high. */
export const CARRY = { ahead: 14, height: 88 };

/** Walking in with a frame under one arm and a hammer in the other. */
export function startPose(x: number) {
  return {
    ...basePose(x, 90),
    pitch: 6,
    // Hands: how far each is drawn towards one of these places (0 to 1)
    leftFrame: 1,
    rightFrame: 0,
    /** Holding the nail against the wall. */
    leftNail: 0,
    rightSwing: 0,
    /** The hammer's swing: 0 raised, 1 landed. */
    strike: 0,
    /** A bigger backswing. */
    big: 0,
    /** Moves where it lands from the nail to his thumb. */
    miss: 0,
    leftShake: 0,
    shakeY: 0,
    /** The sore thumb, brought to his mouth. */
    leftBlow: 0,
    /** One finger under the corner of the frame. */
    rightPoint: 0,
    leftHips: 0,
    rightHips: 0,
    /** An arm held across the chest, to have its sleeve rolled. */
    leftAcross: 0,
    rightAcross: 0,
    /** The other hand doing the rolling, and how far along it is. */
    leftRoll: 0,
    leftRollAt: 0,
    rightRoll: 0,
    rightRollAt: 0,
    rightFist: 0,
    // Frame: its hanging point, and how far it is turned about it
    hangX: x + CARRY.ahead,
    hangY: CARRY.height,
    frameAngle: -5,
    // The outline of what should be in it
    ghost: 0,
    // Hammer: in the hand, or falling
    hammerHeld: 1,
    /** 0 once it has left his hand and is clear of him. */
    hammerFront: 1,
    hammerX: WORK_X + 18,
    hammerY: 5,
    hammerAngle: 4,
    // Nail
    nail: 0,
    /** How far it has been driven in. */
    nailIn: 0,
    ping: 0,
    ouch: 0,
    /** Fades the whole picture between two passes. */
    stage: 0,
  };
}

export type CertificatesPose = BasePose & ReturnType<typeof startPose>;

/** Sleeves up, ready to earn it. */
export const determined = {
  headPitch: 3,
  headTilt: -4,
  brow: -0.55,
  worry: -0.9,
  browSkew: 0,
  eyeWide: 0,
  gazeX: 0,
  gazeY: 0,
  mouthWidth: 12,
  mouthCurve: 0.55,
  mouthSlant: 1.4,
  mouthOpen: 0,
};

/** The still picture, for people who ask for less motion. */
export function readyPose(): CertificatesPose {
  const left = stance(ADMIRE_X + 8, -6, -1, 0, 11);
  const right = stance(ADMIRE_X + 8, 20, 1, 0, 11);

  return {
    ...startPose(ADMIRE_X + 8),
    ...determined,
    yaw: 14,
    pitch: -2,
    shoulders: 3,
    headYaw: -10,
    leftX: left.x,
    leftZ: left.z,
    leftYaw: -12,
    rightX: right.x,
    rightZ: right.z,
    rightYaw: 28,
    leftFrame: 0,
    leftSleeve: 1,
    rightSleeve: 1,
    rightFist: 1,
    hangX: NAIL.x,
    hangY: NAIL.height,
    frameAngle: 0,
    ghost: 0.9,
    hammerHeld: 0,
    hammerFront: 0,
    stage: 1,
  };
}
