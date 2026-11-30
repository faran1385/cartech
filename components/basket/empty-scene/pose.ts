/**
 * Everything that moves in the empty basket scene, as plain numbers. The
 * timeline (scene.ts) only changes these; rig.ts turns them into a drawing.
 *
 * World units are the SVG's: x to the right, heights measured up from the
 * floor, z towards the viewer. A yaw of 0 faces the viewer, 90 faces right.
 */

/** Height of the hips when standing. */
export const HIP = 54;
/** How far behind (or ahead of) the hips the cart's handle is held. */
export const HANDLE_REACH = 36;
/** Where the character stops, which centres the whole group. */
export const STOP_X = 270;
/** He steps clear of the cart to face you. */
export const FRONT_X = STOP_X + 25;

/** Half the distance between the feet. */
const FOOT_SPREAD = 7;

/** Where a foot rests under a body at x, facing yaw. side: -1 left, 1 right. */
export function stance(
  x: number,
  yaw: number,
  side: -1 | 1,
  forward = 0,
  spread = FOOT_SPREAD,
) {
  const angle = (yaw * Math.PI) / 180;
  return {
    x: x - Math.cos(angle) * side * spread + Math.sin(angle) * forward,
    z: Math.sin(angle) * side * spread + Math.cos(angle) * forward,
  };
}

/** Where the feet go when he faces you. */
export const frontStance = (side: -1 | 1) =>
  stance(FRONT_X, side * 12, side, 1, 11);

/** Walking in: facing right, pulling the cart. */
export function startPose(x: number) {
  const left = stance(x, 90, -1);
  const right = stance(x, 90, 1);

  return {
    // Body
    x,
    /** Hips above or below standing height. */
    y: 0,
    yaw: 90,
    /** Bend at the hips, forwards. */
    pitch: 9,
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
    leftYaw: 90,
    rightX: right.x,
    rightZ: right.z,
    rightY: 0,
    rightYaw: 90,
    // Hands: how far each is drawn from hanging towards another place (0 to 1)
    swing: 0,
    leftFling: 0,
    leftShrug: 0,
    leftReach: 0,
    leftGrip: 0,
    rightFling: 0,
    rightShrug: 0,
    rightReach: 0,
    rightGrip: 1,
    /** The rummaging hand's place inside the cart. */
    reachX: 0,
    reachY: 0,
    // Face
    eyeOpen: 1,
    eyeWide: 0,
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
    // Cart: the handle's position; its wheels turn with it
    cartX: x - HANDLE_REACH,
    cartTilt: 0,
    // Effects
    ghost: 0,
    ghostLift: 0,
    shock: 0,
    shockScale: 0.4,
    question: 0,
    questionScale: 0.3,
    questionLift: 0,
  };
}

export type Pose = ReturnType<typeof startPose>;

/** The still picture, for people who ask for less motion: the shrug. */
export function shrugPose(): Pose {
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
