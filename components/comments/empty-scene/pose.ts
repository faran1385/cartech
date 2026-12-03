import { rad } from "@/components/character/math";
import { basePose, stance, type BasePose } from "@/components/character/pose";

/** The suggestion box on its stand: its middle, and how high that is. */
export const BOX = { x: 322, height: 50 };
/** The slot in its lid: where the note goes in. */
export const SLOT = { x: BOX.x - 8, height: BOX.height + 36 };
/** Where he stands to open the box, and to post his note. */
export const WORK_X = 258;
export const POST_X = 278;
/** How tall the note is, and how far the flap drops open. */
export const NOTE_HEIGHT = 24;
export const FLAP_ANGLE = 84;

/**
 * Where the handle on the flap's top edge is, for a flap this far open (0 to
 * 1). The flap hinges at the bottom and drops forwards, so the handle falls.
 */
export function flapHandle(flap: number): [number, number] {
  const turn = rad(Math.min(flap, 1.1) * FLAP_ANGLE);
  return [BOX.x - 18, BOX.height - 26 + 44 * Math.cos(turn)];
}

/** Walking in with a torch in his hand, looking for the box. */
export function startPose(x: number) {
  return {
    ...basePose(x, 90),
    pitch: 5,
    // Hands: how far each is drawn towards one of these places (0 to 1)
    /** The torch, carried low. */
    leftCarry: 1,
    /** The torch, held up to look into the box. */
    leftAim: 0,
    /** The torch, lighting the slot. */
    leftSpot: 0,
    /** On the flap's handle, to unlatch it. */
    rightFlap: 0,
    /** Reaching behind him for the note. */
    rightPocket: 0,
    /** Holding the note: where its top is. */
    rightNote: 0,
    noteHandX: POST_X - 6,
    noteHandY: 70,
    rightHips: 0,
    // Torch: how far it points up, and how bright it shines
    torchAngle: -24,
    torchOn: 0,
    // Box
    /** How far the flap is open (0 to 1). */
    flap: 0,
    /** A little jump of joy, and the squash before it. */
    boxHop: 0,
    boxSquash: 0,
    /** The cobweb in the corner, swinging. */
    web: 0,
    ping: 0,
    // Dust, rising from the box as it opens (0 to 1)
    dust: 0,
    // The note: in his hand, then falling down inside the box (0 to 1)
    noteShown: 0,
    drop: -1,
    /** Fades the whole picture between two passes. */
    stage: 0,
  };
}

export type SuggestionPose = BasePose & ReturnType<typeof startPose>;

/** Looking out at you: come on, your turn. */
export const inviting = {
  headPitch: 0,
  headTilt: -5,
  headYaw: 0,
  brow: 0.35,
  worry: 0,
  browSkew: 0,
  eyeWide: 0,
  eyeOpen: 1,
  gazeX: 0,
  gazeY: 0,
  mouthWidth: 13,
  mouthCurve: 1,
  mouthSlant: 0,
  mouthOpen: 0,
};

/** The still picture, for people who ask for less motion. */
export function invitingPose(): SuggestionPose {
  const x = WORK_X - 18;
  const left = stance(x, 16, -1, 0, 9);
  const right = stance(x, 16, 1, 0, 9);

  return {
    ...startPose(x),
    ...inviting,
    yaw: 16,
    pitch: 0,
    leftX: left.x,
    leftZ: left.z,
    leftYaw: 16,
    rightX: right.x,
    rightZ: right.z,
    rightYaw: 16,
    leftCarry: 0,
    leftSpot: 1,
    rightHips: 1,
    torchOn: 1,
    torchAngle: -28,
    flap: 1,
    drop: 1,
    ping: 0,
    stage: 1,
  };
}
