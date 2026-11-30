import { drawFace } from "./face";
import { createKit, type Kit } from "./kit";
import {
  add,
  axes,
  clamp,
  line,
  mix,
  n,
  scale,
  screen,
  sub,
  unit,
} from "./math";
import type { BasePose } from "./pose";
import { skeleton, type Body, type HandHook } from "./skeleton";

/** What a scene adds to the character: its props and what the hands do. */
export type SceneRig<P extends BasePose> = {
  hands?: HandHook<P>;
  draw?: (pose: P, body: Body, kit: Kit) => void;
};

/** Draws poses into the markup of <Figure />, <Effects /> and a scene's props. */
export function createRig<P extends BasePose>(
  svg: Element,
  scene: SceneRig<P> = {},
) {
  const kit = createKit(svg);
  const { parts, set, show, circle } = kit;

  let order = "";
  /** Puts nearer parts of the body in front. */
  function stack(names: string[]) {
    if (names.join() === order) return;
    order = names.join();
    for (const name of names) {
      const element = parts(name)[0];
      element.parentNode?.appendChild(element);
    }
  }

  return function draw(p: P) {
    const body = skeleton(p, scene.hands);
    const { upper, head, neck, legs, arms } = body;

    for (const name of ["left", "right"] as const) {
      const leg = legs[name];
      set(`${name}Leg`, { d: line(leg.hip, leg.knee, leg.ankle) });
      set(`${name}Shoe`, { d: line(leg.heel, leg.toe) });
      const arm = arms[name];
      set(`${name}Arm`, { d: line(arm.shoulder, arm.elbow, arm.hand) });
      circle(`${name}Hand`, arm.hand);
      // A rolled sleeve bares the forearm, from the wrist up.
      const sleeve = clamp(p[`${name}Sleeve`], 0, 1);
      const cuff = mix(arm.hand, arm.elbow, sleeve * 0.85);
      show(`${name}Skin`, sleeve > 0.02);
      show(`${name}Cuff`, sleeve > 0.02);
      set(`${name}Skin`, { d: line(cuff, arm.hand) });
      const along = unit(sub(arm.hand, arm.elbow));
      set(`${name}Cuff`, { d: line(cuff, add(cuff, scale(along, 3.5))) });
      // In a shrug the hand opens, palm up, with the thumb showing.
      const open = clamp(p[`${name}Shrug`], 0, 1);
      const side = name === "left" ? -1 : 1;
      const out = Math.sign(arm.hand[0] - arm.shoulder[0]) || side;
      const [hx, hy] = screen(arm.hand);
      set(`${name}Palm`, {
        cx: n(hx + out * open * 2),
        cy: n(hy),
        rx: n(6 + open * 3),
        ry: n(6 - open * 2),
        transform: `rotate(${n(-out * open * 14)} ${n(hx)} ${n(hy)})`,
      });
      circle(`${name}Thumb`, add(arm.hand, [-out * 2, 5 * open, 0]));
      set(`${name}Thumb`, { opacity: open > 0.5 ? 1 : 0 });
    }

    const shirt = [
      upper(-13, 33 + p.shoulders),
      upper(13, 33 + p.shoulders),
      upper(8, 4),
      upper(-8, 4),
    ];
    set("shirt", { d: `${line(...shirt)}Z` });
    const pants = [upper(-9, 15), upper(9, 15), upper(8, 2), upper(-8, 2)];
    set("pants", { d: `${line(...pants)}Z` });
    const { forward } = axes(p.yaw);
    for (const side of [-1, 1] as const) {
      const name = side < 0 ? "left" : "right";
      const from = upper(side * 7, 16, 10);
      const to = upper(side * 10, 32 + p.shoulders, 8);
      set(`${name}Strap`, { d: line(from, to) });
      show(`${name}Strap`, forward[2] > -0.2);
    }

    drawFace(kit, p, head, body.nod);
    const [nx, ny] = screen(neck);
    set("head", { transform: `rotate(${n(p.headTilt)} ${n(nx)} ${n(ny)})` });
    circle("skull", head);

    const chest = upper(0, 22)[2];
    const depth = (name: "left" | "right") =>
      (arms[name].elbow[2] + arms[name].hand[2]) / 2;
    const sides = (["left", "right"] as const).toSorted(
      (a, b) => depth(a) - depth(b),
    );
    const behind = sides.filter((name) => depth(name) < chest - 4);
    stack([
      ...behind.map((name) => `${name}ArmGroup`),
      ...(["left", "right"] as const)
        .toSorted((a, b) => legs[a].knee[2] - legs[b].knee[2])
        .map((name) => `${name}LegGroup`),
      "torso",
      "head",
      ...sides
        .filter((name) => !behind.includes(name))
        .map((name) => `${name}ArmGroup`),
    ]);

    // Shadows shrink as he leaves the floor.
    const air = Math.max(0, Math.min(p.leftY, p.rightY));
    set("shadow", {
      cx: n(p.x),
      rx: n(26 - air * 0.5),
      opacity: n(1 - air * 0.03),
    });

    const [x, y] = screen(head);
    set("shock", {
      opacity: n(p.shock),
      transform: `translate(${n(x)} ${n(y)}) scale(${n(p.shockScale * 100) / 100})`,
    });
    set("question", {
      opacity: n(p.question),
      transform: `translate(${n(x + 34)} ${n(y - 22 - p.questionLift)}) scale(${n(p.questionScale * 100) / 100})`,
    });

    scene.draw?.(p, body, kit);
  };
}
