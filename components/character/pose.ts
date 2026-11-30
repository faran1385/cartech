/**
 * Everything about the character that can move, as plain numbers. A scene's
 * timeline only changes these; the rig turns them into a drawing.
 *
 * World units are the SVG's: x to the right, heights measured up from the
 * floor, z towards the viewer. A yaw of 0 faces the viewer, 90 faces right.
 */
import type { Side } from "./math";

/** Height of the hips when standing. */
export const HIP = 54;
/** Half the distance between the feet. */
const FOOT_SPREAD = 7;

/** Where a foot rests under a body at x, facing yaw. side: -1 left, 1 right. */
export function stance(
  x: number,
  yaw: number,
  side: Side,
  forward = 0,
  spread = FOOT_SPREAD,
) {
  const angle = (yaw * Math.PI) / 180;
  return {
    x: x - Math.cos(angle) * side * spread + Math.sin(angle) * forward,
    z: Math.sin(angle) * side * spread + Math.cos(angle) * forward,
  };
}

/** Standing relaxed at x, facing yaw. */
export function basePose(x: number, yaw: number) {
  const left = stance(x, yaw, -1);
  const right = stance(x, yaw, 1);

  return {
    // Body
    x,
    /** Hips above or below standing height. */
    y: 0,
    yaw,
    /** Bend at the hips, forwards. */
    pitch: 0,
    shoulders: 0,
    // Head, relative to the body
    headYaw: 0,
    /** Nod: positive looks down. */
    headPitch: 0,
    /** Lean to one side, on screen. */
    headTilt: 0,
    // Feet, placed on the floor
    leftX: left.x,
    leftZ: left.z,
    leftY: 0,
    leftYaw: yaw,
    /** Lifts the toes while the heel stays down. */
    leftToe: 0,
    rightX: right.x,
    rightZ: right.z,
    rightY: 0,
    rightYaw: yaw,
    rightToe: 0,
    // Hands: how far each is drawn from hanging towards another place (0 to 1)
    swing: 0,
    leftFling: 0,
    leftShrug: 0,
    rightFling: 0,
    rightShrug: 0,
    /** How far each sleeve is rolled up. */
    leftSleeve: 0,
    rightSleeve: 0,
    // Face
    eyeOpen: 1,
    eyeWide: 0,
    /** Above a half, the eyes close contentedly. */
    eyeHappy: 0,
    gazeX: 0,
    gazeY: 0,
    brow: 0,
    /** Raises the inner ends of the brows. */
    worry: 0,
    /** Raises one brow more than the other. */
    browSkew: 0,
    mouthWidth: 10,
    mouthOpen: 0,
    /** 1 smiles, -1 frowns. */
    mouthCurve: 0.7,
    mouthSlant: 0,
    // Marks drawn around the head
    shock: 0,
    shockScale: 0.4,
    question: 0,
    questionScale: 0.3,
    questionLift: 0,
  };
}

export type BasePose = ReturnType<typeof basePose>;
