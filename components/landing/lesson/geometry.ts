/* Shared by the drawing (lesson-drawing.tsx) and its motion (lesson-scene.ts). */

/** The drawing's canvas. It is cropped a little at the sides on narrow screens. */
export const VIEW = { width: 320, height: 180 };
export const FLOOR = 134;
export const TYRE_RADIUS = 54;
/** Centre of the front hub with the car jacked up: the job is drawn around it. */
export const HUB = { x: 160, y: 70 };
export const REAR_HUB = { x: 460, y: 80 };

/**
 * How the car moves on the jack. At rest the body sits `body` lower and the
 * front suspension `ride` lower; lifting tilts it about the front hub, which
 * leaves the rear wheel where it was.
 */
export const REST = { body: 19, ride: 10 };
export const TILT =
  (Math.atan(REST.body / (REAR_HUB.x - HUB.x)) * 180) / Math.PI;

const round = (value: number) => Math.round(value * 100) / 100;

/** The five nut positions, clockwise from the top. */
export const NUTS = [0, 1, 2, 3, 4].map((index) => {
  // Distance from the hub's centre: 11.5.
  const angle = ((index * 72 - 90) * Math.PI) / 180;
  return {
    x: round(HUB.x + 11.5 * Math.cos(angle)),
    y: round(HUB.y + 11.5 * Math.sin(angle)),
  };
});

/** The two bolts that hold the caliper. */
export const BOLTS = [
  { x: 194, y: 52 },
  { x: 194, y: 88 },
];

/** Where removed parts are collected, top left: nuts above, bolts below. */
export const NUT_SLOTS = [0, 1, 2, 3, 4].map((index) => ({
  x: 36 + index * 14,
  y: 19,
}));
export const BOLT_SLOTS = [0, 1].map((index) => ({
  x: 36 + index * 14,
  y: 35,
}));

/** Where the pad sits on the disc, and where it is held up to be looked at. */
export const PAD_SEAT = { x: 195, y: 70 };
export const PAD_STAGE = { x: 146, y: 72 };

/** The jack stands under the sill, just behind the front wheel. */
export const JACK_X = 262;

/**
 * The scissor jack's shape, from 0 (lowered) to 1 (car fully up). The saddle
 * follows the sill as the body rises and tilts.
 */
export function jack(lift: number) {
  const saddle = 111 - 12.6 * lift;
  const half = (131 - (saddle + 3)) / 2;
  const reach = Math.sqrt(26 * 26 - half * half);
  const knee = round(131 - half);
  const left = round(JACK_X - reach);
  const right = round(JACK_X + reach);

  return {
    saddle: round(saddle),
    knee,
    right,
    arms: `M${JACK_X} 131L${left} ${knee}L${JACK_X} ${round(saddle + 3)}L${right} ${knee}L${JACK_X} 131M${left} ${knee}L${right + 6} ${knee}`,
  };
}

/**
 * The brake hose from the car to the caliper. `angle` is how far the hanging
 * caliper has swung; without it, the caliper is bolted on.
 */
export function hose(angle?: number) {
  if (angle === undefined) return "M196 30C208 34 212 52 202 60";

  const radians = (angle * Math.PI) / 180;
  // The hose joins the caliper just below and right of the bolt hole it hangs by.
  const x = round(222 + 9 * Math.cos(radians) - 8 * Math.sin(radians));
  const y = round(44 + 9 * Math.sin(radians) + 8 * Math.cos(radians));
  return `M196 30C244 18 ${x + 18} ${y + 10} ${x} ${y}`;
}

/** What the camera looks at: a point of the drawing, and how close. */
const shot = (x: number, y: number, zoom: number) => ({
  x: round(VIEW.width / 2 - x * zoom),
  y: round(VIEW.height / 2 - y * zoom),
  scale: zoom,
});

export const SHOTS = {
  wholeCar: shot(300, 54, 0.52),
  jacking: shot(236, 66, 0.7),
  wheel: shot(160, 90, 1),
  nuts: shot(160, 82.9, 1.42),
  aside: shot(135.4, 87.1, 1.14),
  caliper: shot(186, 78, 1.7),
  pad: shot(160, 80, 1.7),
  refit: shot(184, 79, 1.55),
  wheelOn: shot(140, 82, 1.2),
  roadTest: shot(278, 54, 0.52),
};

export type Point = { x: number; y: number };
export type Shot = ReturnType<typeof shot>;

/** Where a point of the drawing appears on screen in a given shot. */
export const onScreen = (point: Point, view: Shot) => ({
  x: point.x * view.scale + view.x,
  y: point.y * view.scale + view.y,
});
