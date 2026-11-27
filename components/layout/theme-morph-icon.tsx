"use client";

import { useEffect, useRef, useState } from "react";

type Arc = { x: number; y: number; r: number; from: number; sweep: number; parts: number };

/** Circle arcs (degrees, clockwise) as one closed run of cubic curves. */
function outline(arcs: Arc[]): number[] {
  const points: number[] = [];
  for (const { x, y, r, from, sweep, parts } of arcs) {
    const step = ((sweep / parts) * Math.PI) / 180;
    const handle = (4 / 3) * Math.tan(step / 4) * r;
    for (let i = 0; i < parts; i += 1) {
      const a = (from * Math.PI) / 180 + step * i;
      const b = a + step;
      const [ax, ay] = [x + r * Math.cos(a), y + r * Math.sin(a)];
      const [bx, by] = [x + r * Math.cos(b), y + r * Math.sin(b)];
      if (points.length === 0) points.push(ax, ay);
      points.push(
        ax - handle * Math.sin(a), ay + handle * Math.cos(a),
        bx + handle * Math.sin(b), by - handle * Math.cos(b),
        bx, by,
      );
    }
  }
  return points;
}

// Both shapes are built from the same number of curves, so one can flow into the other.
const moon = outline([
  { x: 12, y: 12, r: 9, from: 0, sweep: 270, parts: 4 },
  // The bite: the same two tips joined by an arc that curves inwards.
  { x: 17.74, y: 6.26, r: 6.6, from: 209.6, sweep: -149.2, parts: 2 },
]);
const sun = outline([
  { x: 12, y: 12, r: 4, from: 0, sweep: 270, parts: 4 },
  { x: 12, y: 12, r: 4, from: 270, sweep: 90, parts: 2 },
]);

const rays =
  "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41";

/** The whole icon at a point between moon (0) and sun (1). */
function frame(t: number) {
  const [x, y, ...rest] = moon.map((value, i) =>
    Number((value + (sun[i] - value) * t).toFixed(3)),
  );
  return {
    body: `M${x} ${y}C${rest.join(" ")}Z`,
    spin: `rotate(${90 * t} 12 12)`,
    rays: `translate(12 12) rotate(${-90 * (1 - t)}) scale(${0.5 + 0.5 * t}) translate(-12 -12)`,
    // Rays stay hidden until the disc is mostly round.
    raysOpacity: Math.max(0, (t - 0.3) / 0.7),
  };
}

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const DURATION = 520;

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** The still icon for the server render: CSS picks one, so nothing mismatches. */
export function StaticThemeIcon({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      <path className="dark:hidden" d={frame(0).body} />
      <g className="hidden dark:block">
        <path d={frame(1).body} />
        <path d={rays} />
      </g>
    </svg>
  );
}

/**
 * A moon that reshapes into a sun and back: the crescent fills out into a disc
 * while the rays turn in around it. Drawn frame by frame straight into the DOM.
 */
export function ThemeMorphIcon({ sunny, className }: { sunny: boolean; className?: string }) {
  const target = sunny ? 1 : 0;
  const [initial] = useState(() => frame(target));
  const progress = useRef(target);
  const spinRef = useRef<SVGPathElement>(null);
  const raysRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const draw = (t: number) => {
      progress.current = t;
      const next = frame(t);
      spinRef.current?.setAttribute("d", next.body);
      spinRef.current?.setAttribute("transform", next.spin);
      raysRef.current?.setAttribute("transform", next.rays);
      raysRef.current?.setAttribute("opacity", String(next.raysOpacity));
    };

    // Starts from wherever the last change got to, so quick clicks stay smooth.
    const start = progress.current;
    const distance = target - start;
    if (distance === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(target);
      return;
    }

    let request = 0;
    let began: number | undefined;
    const tick = (now: number) => {
      began ??= now;
      const t = Math.min(1, (now - began) / (DURATION * Math.abs(distance)));
      draw(start + distance * ease(t));
      if (t < 1) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [target]);

  return (
    <svg {...svgProps} className={className}>
      <path ref={spinRef} d={initial.body} transform={initial.spin} />
      <path ref={raysRef} d={rays} transform={initial.rays} opacity={initial.raysOpacity} />
    </svg>
  );
}
