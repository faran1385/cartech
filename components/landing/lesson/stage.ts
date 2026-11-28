import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { HUB, FLOOR, REAR_HUB, REST, SHOTS, TYRE_RADIUS } from "./geometry";
import type { Point } from "./geometry";

gsap.registerPlugin(DrawSVGPlugin);

/** Every part of the drawing that moves. */
export function createStage(root: Element) {
  const all = (name: string) =>
    Array.from(root.querySelectorAll<SVGElement>(`[data-lesson="${name}"]`));
  const one = (name: string) => all(name)[0];

  return {
    camera: one("camera"),
    shake: one("shake"),
    veil: one("veil"),
    // The car.
    car: one("car"),
    dive: all("dive"),
    body: all("body"),
    ride: all("ride"),
    lamp: one("lamp"),
    rearRoll: one("rear-roll"),
    // The front wheel and its nuts.
    travel: one("travel"),
    squash: one("squash"),
    roll: one("roll"),
    shadow: one("shadow"),
    seated: all("seated"),
    dust: all("dust"),
    // The brake.
    rotor: one("rotor"),
    glint: one("glint"),
    blur: one("blur"),
    hose: one("hose"),
    caliper: one("caliper"),
    pulse: one("caliper-pulse"),
    swing: one("swing"),
    lit: one("caliper-lit"),
    bolts: all("bolt"),
    hook: one("hook"),
    seatWorn: one("seat-worn"),
    seatLit: one("seat-lit"),
    seatFresh: one("seat-fresh"),
    // The pads held up to compare.
    dim: one("dim"),
    worn: one("worn"),
    wornFace: one("worn-face"),
    wornSide: one("worn-side"),
    wornPing: one("worn-ping"),
    fresh: one("fresh"),
    freshFace: one("fresh-face"),
    freshSide: one("fresh-side"),
    gaugeSlots: all("gauge-slot"),
    gaugeFull: all("gauge-full"),
    gaugeLow: one("gauge-low"),
    warning: one("warning"),
    // Tools and effects.
    wrench: one("wrench"),
    socket: one("socket"),
    whirl: one("whirl"),
    ratchet: one("ratchet"),
    lever: one("lever"),
    jack: one("jack"),
    jackArms: one("jack-arms"),
    jackSaddle: one("jack-saddle"),
    jackCrank: one("jack-crank"),
    jackHandle: one("jack-handle"),
    rise: one("rise"),
    burst: one("burst"),
    // On top of the picture.
    nuts: {
      slots: all("nut-slot"),
      pings: all("nut-ping"),
      flying: all("nut-flying"),
      collected: all("nut-collected"),
    },
    boltTray: {
      slots: all("bolt-slot"),
      pings: all("bolt-ping"),
      flying: all("bolt-flying"),
      collected: all("bolt-collected"),
    },
    ghosts: all("ghost"),
    done: one("done"),
    tick: one("tick"),
    success: one("success"),
    successRing: one("success-ring"),
    successTick: one("success-tick"),
  };
}

export type Stage = ReturnType<typeof createStage>;

/** Puts every part where the drawing starts, with the point it turns about. */
export function prepare(stage: Stage) {
  const about = (target: gsap.TweenTarget, point: Point, more?: object) =>
    gsap.set(target, {
      svgOrigin: `${point.x} ${point.y}`,
      smoothOrigin: false,
      ...more,
    });
  const origin = { x: 0, y: 0 };

  // GSAP measures an origin through any transform already on the element, so
  // the still drawing's own are cleared first. Reverting brings them back.
  gsap.set([stage.camera, ...stage.body], { attr: { transform: "" } });

  about(stage.camera, origin, SHOTS.wholeCar);
  about(stage.body, HUB, { x: 0, y: REST.body, rotation: 0 });
  about(stage.dive, { x: 300, y: REAR_HUB.y }, { rotation: 0 });
  gsap.set(stage.ride, { y: REST.ride });
  about(stage.rearRoll, REAR_HUB);

  about(stage.roll, HUB);
  about(stage.squash, { x: HUB.x, y: HUB.y + TYRE_RADIUS });
  about(stage.shadow, { x: HUB.x, y: FLOOR + 3 });
  gsap.set(stage.seated, { transformOrigin: "50% 50%" });

  about([stage.rotor, stage.blur, stage.pulse], HUB);
  about(stage.glint, HUB, { rotation: 150 });
  about(stage.swing, { x: 194, y: 52 });
  gsap.set(stage.bolts, { transformOrigin: "50% 50%" });

  about(
    [
      stage.seatWorn,
      stage.worn,
      stage.wornFace,
      stage.wornSide,
      stage.fresh,
      stage.freshFace,
      stage.freshSide,
      stage.warning,
    ],
    origin,
  );
  about(stage.wornPing, { x: -2, y: 0 });
  gsap.set([...stage.gaugeSlots, ...stage.gaugeFull, stage.gaugeLow], {
    transformOrigin: "50% 50%",
  });

  about(stage.wrench, origin, { x: 330, y: 150, rotation: 28 });
  about([stage.socket, stage.whirl, stage.ratchet, stage.jackHandle], origin);
  about(stage.lever, origin, { rotation: 30 });

  about(
    [
      ...stage.nuts.flying,
      ...stage.nuts.pings,
      ...stage.boltTray.flying,
      ...stage.boltTray.pings,
      ...stage.ghosts,
      stage.burst,
      stage.done,
      stage.success,
      stage.successRing,
    ],
    origin,
  );
  gsap.set([...stage.nuts.slots, ...stage.boltTray.slots], {
    transformOrigin: "50% 50%",
    scale: 0,
  });
  gsap.set([stage.tick, stage.successTick], { drawSVG: "0%" });
}
