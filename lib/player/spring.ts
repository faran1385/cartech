/** A point or a speed in two directions, in pixels or pixels per second. */
export type Vec = { x: number; y: number };

/** A movement that can be caught in mid-air; it returns where it was. */
export type Motion = { stop: () => Vec };

const STEP = 1 / 240;
/** Stiffer is quicker; mass is 1. */
const STIFFNESS = 200;
/** Below 1 it overshoots a little before it settles. */
const DAMPING_RATIO = 0.72;
/** How far a toss would carry on if left alone, in seconds of the throw's speed. */
const COAST = 0.17;
const MAX_SPEED = 4000;

type Point = { t: number; x: number; y: number };

/** Speed of the pointer at release, from where it was in the last 100 ms. */
export function releaseVelocity(trail: Point[], now: number): Vec {
  const recent = trail.filter((point) => now - point.t < 100);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!first || !last || last.t <= first.t) return { x: 0, y: 0 };
  const seconds = (last.t - first.t) / 1000;
  const clamp = (value: number) =>
    Math.max(-MAX_SPEED, Math.min(MAX_SPEED, value));
  return {
    x: clamp((last.x - first.x) / seconds),
    y: clamp((last.y - first.y) / seconds),
  };
}

/** Where a thrown thing would come to rest if nothing caught it. */
export function coastTo(from: Vec, velocity: Vec): Vec {
  return { x: from.x + velocity.x * COAST, y: from.y + velocity.y * COAST };
}

/**
 * Lets go of something `from` away from where it belongs and sets it moving at
 * `velocity`: a spring pulls it home, so the throw carries on before it turns
 * back, then settles with a small overshoot. Each frame reports how far it still
 * is from home; `onRest` comes once it has stopped. No curve is picked by hand,
 * so a hard throw and a gentle drop each look right.
 */
export function springHome(
  from: Vec,
  velocity: Vec,
  onFrame: (offset: Vec) => void,
  onRest: () => void,
): Motion {
  const damping = 2 * DAMPING_RATIO * Math.sqrt(STIFFNESS);
  let { x, y } = from;
  let vx = velocity.x;
  let vy = velocity.y;
  let owed = 0;
  let before = performance.now();
  let frame = 0;

  function tick(now: number) {
    // A slow frame is not allowed to throw the simulation off.
    owed += Math.min(0.064, (now - before) / 1000);
    before = now;
    while (owed >= STEP) {
      vx += (-STIFFNESS * x - damping * vx) * STEP;
      vy += (-STIFFNESS * y - damping * vy) * STEP;
      x += vx * STEP;
      y += vy * STEP;
      owed -= STEP;
    }
    if (Math.hypot(x, y) < 0.4 && Math.hypot(vx, vy) < 8) {
      onFrame({ x: 0, y: 0 });
      onRest();
      return;
    }
    onFrame({ x, y });
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);

  return {
    stop() {
      cancelAnimationFrame(frame);
      return { x, y };
    },
  };
}
