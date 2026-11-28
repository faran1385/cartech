import { cn } from "@/lib/cn";

export const hexagon = "M4.2 0L2.1 3.64H-2.1L-4.2 0L-2.1-3.64H2.1Z";

/** A wheel nut, drawn round its own centre. */
export function Nut({ className }: { className?: string }) {
  return (
    <g className={cn("fill-screen-6", className)}>
      <path d={hexagon} />
      <circle r="1.7" className="fill-screen-3" />
    </g>
  );
}

/** A caliper bolt: a washer and a hex head. */
export function Bolt({ className }: { className?: string }) {
  return (
    <g className={cn("fill-screen-6", className)}>
      <circle r="4.2" className="opacity-60" />
      <path d={hexagon} transform="rotate(30) scale(0.72)" />
      <circle r="1" className="fill-screen-3" />
    </g>
  );
}
