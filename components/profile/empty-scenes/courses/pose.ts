import { basePose, stance, type BasePose } from "@/components/character/pose";

/** Where the stool is set down, and where the screen stands. */
export const STOOL_X = 188;
export const SCREEN_X = 328;
/** Where the screen's plug lies, unplugged, until he finds it. */
export const PLUG = { x: SCREEN_X + 36, height: 5 };
/** Where he stops to put the stool behind him. */
export const ARRIVE_X = STOOL_X + 22;
/** Where it lands when he lets go of it. */
export const DROP_X = ARRIVE_X + 64;
/** Which way he faces when seated: mostly towards the screen. */
export const SEAT_YAW = 65;
/** How low his hips are on the stool. */
export const SEAT_Y = -15;

/** Where the feet rest when he sits. */
export const seatStance = (side: -1 | 1) =>
  stance(STOOL_X, SEAT_YAW, side, 28, 8);

/** Walking in with the folded stool. */
export function startPose(x: number) {
  return {
    ...basePose(x, 90),
    pitch: 6,
    // Hands: how far each is drawn towards one of these places (0 to 1)
    leftRest: 0,
    rightRest: 0,
    // The stool is carried on his far side, so it stays behind him
    leftCarry: 1,
    /** Reaching back to set the stool down. */
    leftPlace: 0,
    rub: 0,
    /** Which hand is ahead while rubbing them together, -1 to 1. */
    rubPhase: 0,
    rightPocket: 0,
    rightAim: 0,
    /** Thrusts the remote at the screen. */
    press: 0,
    /** Shakes it. */
    jolt: 0,
    rightToss: 0,
    rightWind: 0,
    rightStrike: 0,
    rightDig: 0,
    rightHold: 0,
    rightChin: 0,
    // Stool: in the hand, or standing where it was put
    stoolHeld: 1,
    stoolOpen: 0,
    stoolHeight: 7,
    // Remote: in the hand, or flying
    remote: 0,
    remoteHeld: 1,
    remoteX: STOOL_X - 4,
    remoteY: 104,
    remoteSpin: 20,
    // The plug on the end of the screen's cord
    plugHeld: 0,
    plugX: PLUG.x,
    plugY: PLUG.height,
    /** How it lies: which way its prongs point, in degrees from upwards. */
    plugTurn: 82,
    cableSwing: 0,
    // Screen
    /** 1 while he is behind it. */
    screenFront: 0,
    wobble: 0,
    play: 0,
    bar: 0,
    hit: 0,
    signal: 0,
    /** Fades the whole picture between two passes. */
    stage: 0,
  };
}

export type CoursesPose = BasePose & ReturnType<typeof startPose>;

/** Chin on his hand, elbow on his knee, looking at you. */
export const waiting = {
  pitch: 34,
  headPitch: -13,
  headYaw: -SEAT_YAW,
  headTilt: 7,
  leftRest: 1,
  rightRest: 0,
  rightChin: 1,
  eyeOpen: 0.62,
  brow: -0.15,
  worry: 0.35,
  mouthCurve: -0.5,
  mouthWidth: 12,
};

/** The still picture, for people who ask for less motion: the wait. */
export function waitPose(): CoursesPose {
  const left = seatStance(-1);
  const right = seatStance(1);

  return {
    ...startPose(STOOL_X),
    ...waiting,
    y: SEAT_Y,
    yaw: SEAT_YAW,
    leftX: left.x,
    leftZ: left.z,
    leftYaw: SEAT_YAW - 10,
    rightX: right.x,
    rightZ: right.z,
    rightYaw: SEAT_YAW + 6,
    leftCarry: 0,
    stoolHeld: 0,
    stoolOpen: 1,
    stoolHeight: 0,
    remote: 1,
    remoteHeld: 0,
    remoteX: STOOL_X - 44,
    remoteY: 3,
    remoteSpin: 96,
    plugX: DROP_X,
    plugTurn: -82,
    play: 1,
    stage: 1,
  };
}
