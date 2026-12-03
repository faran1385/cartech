/* He checks the mailbox, finds it empty, and lets you know before moving on. */
import { createRig } from "@/components/character/rig";
import { createStory, distance } from "@/components/character/timeline";
import {
  MAILBOX_X,
  STEPS_IN,
  STEPS_OUT,
  STOP_X,
  startPose,
} from "./pose";
import { mailboxRig } from "./rig";

export function createScene(svg: Element) {
  const pose = startPose(STOP_X - distance(STEPS_IN));
  const { to, blink, walk, play } = createStory(
    pose,
    createRig(svg, mailboxRig),
  );

  to(0, 0.28, { stage: 1 });
  const arrived = walk(0, STOP_X - distance(STEPS_IN), STEPS_IN, 0.27);
  blink(1.05);

  // He notices the mailbox and reaches for its little door.
  let t = arrived + 0.12;
  to(t, 0.2, { pitch: -3, headYaw: -12, gazeX: 1 }, "power2.out");
  to(t + 0.12, 0.3, { reach: 1, pitch: 5 }, "power2.inOut");
  to(t + 0.34, 0.3, { door: 1 }, "back.out(1.8)");
  to(t + 0.42, 0.2, { headPitch: 17, gazeY: 1, eyeWide: 0.15 }, "power2.out");

  // A quiet beat to let the empty interior register.
  t += 0.78;
  to(t, 0.2, { headPitch: 5, gazeY: 0.8, mouthCurve: 0, mouthWidth: 7 });
  blink(t + 0.12);

  // Eyes first, then the head and shoulders: a delayed double-take.
  t += 0.48;
  to(t, 0.13, {
    eyeWide: 1,
    brow: 1.15,
    mouthOpen: 5,
    mouthWidth: 8,
    mouthCurve: 0,
    shock: 1,
    shockScale: 1,
  }, "back.out(2.4)");
  to(t + 0.12, 0.3, { headYaw: -48, headTilt: -5 }, "power2.out");
  to(t + 0.34, 0.36, { yaw: 0, headYaw: 0, pitch: -3 }, "back.out(1.5)");
  to(t + 0.4, 0.2, { shock: 0, gazeX: 0, gazeY: 0 });
  to(t + 0.45, 0.28, { point: 1, reach: 0 }, "back.out(2.2)");
  blink(t + 0.72);

  // Holds the look and points back at the empty mailbox.
  t += 1.05;
  to(t, 0.18, { brow: 0.8, mouthOpen: 2, eyeWide: 0.65 });
  to(t + 0.12, 0.16, { mouthOpen: 0, mouthCurve: -0.15 });

  // Turns away in two parts: head leads, then the body follows.
  t += 0.72;
  to(t, 0.18, { headYaw: 52, gazeX: 1, point: 0 }, "power2.out");
  to(t + 0.16, 0.32, { yaw: 90, headYaw: 0, pitch: 5 }, "power2.inOut");
  to(t + 0.28, 0.25, { eyeWide: 0, brow: 0, mouthOpen: 0, mouthCurve: 0.7 });

  // Walks on and leaves enough room for the next pass to begin cleanly.
  const gone = walk(t + 0.48, STOP_X, STEPS_OUT, 0.25);
  to(gone - 0.3, 0.3, { stage: 0 }, "power1.in");

  return play(0.6);
}
