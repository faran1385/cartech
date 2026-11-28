/* Shared by the drawing (wheel-drawing.tsx) and its motion (wheel-scene.ts). */

/** The drawing's canvas. It is cropped a little at the sides on narrow screens. */
export const VIEW = { width: 320, height: 180 };
/** Centre of the hub and, before it comes off, of the wheel. */
export const HUB = { x: 160, y: 70 };
export const FLOOR = 134;
export const TYRE_RADIUS = 54;
/** Distance of the five wheel nuts from the hub's centre. */
const NUT_CIRCLE = 11.5;

const round = (value: number) => Math.round(value * 100) / 100;

/** The five nut positions, clockwise from the top. */
export const NUTS = [0, 1, 2, 3, 4].map((index) => {
  const angle = ((index * 72 - 90) * Math.PI) / 180;
  return {
    x: round(HUB.x + NUT_CIRCLE * Math.cos(angle)),
    y: round(HUB.y + NUT_CIRCLE * Math.sin(angle)),
  };
});

/** Where each nut is collected: a row of five places, top left. */
export const SLOTS = [0, 1, 2, 3, 4].map((index) => ({
  x: 36 + index * 14,
  y: 19,
}));
