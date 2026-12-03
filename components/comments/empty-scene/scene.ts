/*
 * The story: he comes in with a torch to find the suggestion box, lifts the
 * flap in a cloud of dust and shines the torch in. Nothing. He looks at you and
 * shrugs, then has an idea, takes a note from his back pocket and posts it
 * himself. The box hops for joy. He steps back and lights the slot for you.
 */
import { stance } from "@/components/character/pose";
import { createRig } from "@/components/character/rig";
import { createStory, distance } from "@/components/character/timeline";
import { NOTE_HEIGHT, SLOT, WORK_X, inviting, startPose } from "./pose";
import { suggestionRig } from "./rig";

const STEPS_IN = 6;
/** Where he stands when he turns to you. */
const FACE_X = WORK_X - 12;
/** Where he stands to light the slot at the end. */
const LIGHT_X = WORK_X - 18;

/** Builds one looping pass. */
export function createScene(svg: Element) {
  const pose = startPose(WORK_X - distance(STEPS_IN));
  const { to, blink, step, walk, play } = createStory(
    pose,
    createRig(svg, suggestionRig),
  );
  /** Switches something over at once. */
  const cut = (at: number, values: Parameters<typeof to>[2]) =>
    to(at, 0.01, values, "none");
  /** Where the feet go when he faces you, either side of x. */
  const facing = (x: number, side: -1 | 1) => stance(x, 16, side, 0, 9);

  to(0, 0.3, { stage: 1 });

  // 1. In he comes, torch down at his side, looking for something.
  const arrived = walk(0, WORK_X - distance(STEPS_IN), STEPS_IN, 0.27);
  blink(1.1);

  // 2. There it is. He takes hold of the flap.
  let t = arrived;
  to(t, 0.25, { brow: 0.6, mouthWidth: 12, mouthCurve: 1, pitch: 9 });
  to(t + 0.12, 0.3, { rightFlap: 1 }, "power2.out");

  // 3. He unlatches it and lets go: the flap drops open, with a bounce, and
  // out comes a cloud of dust.
  t += 0.55;
  to(t, 0.25, { flap: 0.28 }, "power2.out");
  to(t + 0.28, 0.15, { rightFlap: 0 });
  to(t + 0.3, 0.6, { flap: 1 }, "bounce.out");
  const puff = t + 0.5;
  to(puff, 1.1, { dust: 1 }, "power1.out");
  [9, -7, 4.5, -2.5, 1, 0].forEach((angle, i) => {
    to(puff + i * 0.16, 0.16, { web: angle });
  });
  // He pulls his head back, squints and coughs.
  to(puff + 0.1, 0.16, {
    headPitch: -9,
    pitch: 2,
    eyeOpen: 0.15,
    mouthOpen: 3,
    mouthWidth: 9,
    mouthCurve: -0.3,
    brow: -0.2,
  });
  [0, 1].forEach((i) => {
    to(puff + 0.3 + i * 0.26, 0.1, { pitch: 8, headPitch: 2 }, "power2.out");
    to(puff + 0.4 + i * 0.26, 0.16, { pitch: 2, headPitch: -9 });
  });
  to(puff + 0.85, 0.25, {
    eyeOpen: 1,
    mouthOpen: 0,
    mouthCurve: 0.2,
    headPitch: 0,
  });
  blink(puff + 1.05);

  // 4. The torch comes up and clicks on, flickering.
  t += 1.65;
  to(
    t,
    0.35,
    { leftCarry: 0, leftAim: 1, torchAngle: 6, pitch: 8 },
    "power2.out",
  );
  [1, 0.1, 0.8, 0.2, 1].forEach((level, i) => {
    to(t + 0.34 + i * 0.07, 0.06, { torchOn: level }, "none");
  });
  // He leans in to see.
  to(t + 0.45, 0.35, {
    pitch: 14,
    headPitch: 6,
    gazeX: 0.9,
    eyeWide: 0.4,
    brow: 0.6,
    mouthWidth: 9,
    mouthCurve: 0.3,
    mouthSlant: 0,
  });
  // The beam goes over every corner: down, across, up.
  to(t + 0.85, 0.3, { torchAngle: -12, gazeY: 0.7 });
  to(t + 1.2, 0.4, { torchAngle: 15, gazeY: -0.5 });
  to(t + 1.65, 0.3, { torchAngle: 2, gazeY: 0 });
  blink(t + 1.5);

  // 5. Nothing. Not a single note.
  t += 2.05;
  to(t, 0.25, {
    eyeWide: 0,
    question: 1,
    questionScale: 0.3,
    browSkew: 1,
    mouthCurve: 0,
    mouthWidth: 7,
    worry: 0.5,
    headTilt: 5,
    gazeX: 0.3,
  });
  to(t + 0.45, 0.06, { torchOn: 0 }, "none");
  blink(t + 0.7);

  // 6. He straightens up, turns to you and shrugs.
  t += 1.0;
  to(t, 0.4, {
    x: FACE_X,
    yaw: 16,
    pitch: 0,
    headPitch: 0,
    gazeX: 0,
    gazeY: 0,
  });
  const stepLeft = facing(FACE_X, -1);
  const stepRight = facing(FACE_X, 1);
  step(t, 0.22, "left", stepLeft, 16, 6);
  step(t + 0.18, 0.22, "right", stepRight, 16, 6);
  to(t + 0.3, 0.3, {
    leftAim: 0,
    leftShrug: 1,
    rightShrug: 1,
    torchAngle: -30,
  });
  to(t + 0.3, 0.3, {
    question: 0,
    brow: 1,
    worry: 0.6,
    mouthCurve: -0.6,
    mouthWidth: 9,
    headTilt: 6,
    browSkew: 0,
  });
  blink(t + 0.9);

  // 7. An idea! He reaches behind him for his back pocket.
  t += 1.35;
  to(t, 0.25, { leftShrug: 0, rightShrug: 0, torchAngle: -24, leftCarry: 1 });
  to(t, 0.12, {
    shock: 1,
    shockScale: 0.5,
    eyeWide: 0.8,
    brow: 1,
    worry: 0,
    mouthOpen: 3,
    mouthCurve: 0.8,
    headTilt: 0,
  });
  to(t + 0.3, 0.2, { shock: 0 });
  to(t + 0.3, 0.25, {
    eyeWide: 0,
    mouthOpen: 0,
    mouthWidth: 12,
    brow: 0.4,
    eyeHappy: 1,
  });
  to(t + 0.12, 0.3, { rightPocket: 1 }, "power2.out");
  to(t + 0.5, 0.2, { eyeHappy: 0 });

  // 8. Back to the box, with the note.
  t += 0.6;
  to(t, 0.3, { yaw: 90, headYaw: 0 });
  const back = walk(t, FACE_X, 2, 0.3);
  cut(back - 0.5, { noteShown: 1 });
  to(back - 0.5, 0.3, { rightPocket: 0, rightNote: 1 }, "power2.out");
  to(back - 0.3, 0.25, { pitch: 8 });
  // Held over the slot, then down it goes.
  t = back + 0.15;
  to(t, 0.4, {
    noteHandX: SLOT.x,
    noteHandY: SLOT.height + NOTE_HEIGHT,
    brow: 0.3,
    mouthCurve: 0.9,
  }, "power2.inOut");
  to(t + 0.45, 0.3, { noteHandY: SLOT.height - 1, pitch: 10 }, "power2.in");
  cut(t + 0.76, { noteShown: 0 });
  to(t + 0.78, 0.25, { rightNote: 0, rightHips: 1, pitch: 4 });
  // The box takes it: a spark at the slot and a hop of joy.
  const hop = t + 0.8;
  to(hop, 0.1, { ping: 1 }, "power2.out");
  to(hop + 0.25, 0.3, { ping: 0 });
  to(hop, 0.1, { boxSquash: 0.1 }, "power1.out");
  to(hop + 0.1, 0.18, { boxSquash: -0.06, boxHop: 9 }, "power2.out");
  to(hop + 0.28, 0.2, { boxHop: 0, boxSquash: 0.08 }, "power2.in");
  to(hop + 0.48, 0.22, { boxSquash: 0 }, "back.out(3)");
  to(hop, 0.01, { drop: 0 }, "none");
  to(hop + 0.05, 0.5, { drop: 1 }, "bounce.out");
  to(hop, 0.25, { eyeHappy: 1, mouthWidth: 14, mouthCurve: 1 });

  // 9. He steps back, turns to you and lights the slot: your turn.
  t = hop + 0.9;
  to(t, 0.35, { x: LIGHT_X, yaw: 16, pitch: 0, headPitch: 0 });
  step(t, 0.22, "left", facing(LIGHT_X, -1), 16, 6);
  step(t + 0.18, 0.22, "right", facing(LIGHT_X, 1), 16, 6);
  to(
    t + 0.1,
    0.4,
    { leftCarry: 0, leftSpot: 1, torchAngle: -28 },
    "power2.out",
  );
  to(t + 0.3, 0.12, { torchOn: 1 }, "none");
  to(t + 0.3, 0.4, { ...inviting, eyeHappy: 0 }, "power2.inOut");
  t += 0.9;
  blink(t + 0.3);
  /** The toes lift and slap down; the heel stays put. */
  const tap = (at: number) => {
    to(at, 0.16, { rightToe: 1.5 }, "sine.out");
    to(at + 0.16, 0.09, { rightToe: 0 }, "power2.in");
  };
  [1.1, 1.42, 1.74].forEach((at) => tap(t + at));
  to(t + 1.4, 0.3, { headTilt: -1 });
  blink(t + 2.0);
  to(t + 2.9, 0.35, { stage: 0 }, "power1.in");

  // The first pass skips the empty moment before he steps into view.
  return play(0.2);
}
