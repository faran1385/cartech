import { FLOOR } from "@/components/character/math";
import { NAIL } from "./pose";

/** An empty picture frame and its wire. Origin: where it hangs. */
export function Frame() {
  return (
    <g data-p="frame">
      <path
        d="M-20 12L0 0L20 12"
        className="stroke-muted"
        strokeWidth="1.6"
        fill="none"
      />
      <rect
        x="-34"
        y="12"
        width="68"
        height="52"
        rx="4"
        className="fill-brand-action stroke-foreground"
        strokeWidth="2.4"
      />
      <rect
        x="-27"
        y="19"
        width="54"
        height="38"
        rx="2"
        className="fill-background stroke-foreground"
        strokeWidth="1.6"
      />
      {/* The certificate that is not there. */}
      <g
        data-p="ghost"
        opacity="0"
        className="stroke-brand-action"
        strokeWidth="2"
        fill="none"
      >
        <rect
          x="-21"
          y="24"
          width="42"
          height="28"
          rx="2"
          strokeDasharray="4 4"
        />
        <path d="M-13 32H13M-13 38H3" strokeDasharray="4 4" />
        <circle cx="12" cy="42" r="4.5" />
        <path d="M10 46L8 51M14 46L16 51" />
      </g>
    </g>
  );
}

export function Nail() {
  return (
    <path
      data-p="nail"
      display="none"
      className="stroke-foreground"
      strokeWidth="2.4"
      fill="none"
    />
  );
}

/**
 * In his hand it is drawn in front of him, dropped it lies behind his feet.
 * Origin: the grip. It points to the right.
 */
export function Hammer({ layer }: { layer: "hammerBack" | "hammerFront" }) {
  return (
    <g data-p={layer}>
      <g data-p="hammer">
        <path data-p="handle" className="stroke-foreground" strokeWidth="6.5" />
        <path data-p="handle" className="stroke-brand-action" strokeWidth="3" />
        <rect
          x="15"
          y="-9"
          width="8"
          height="18"
          rx="2"
          className="fill-foreground stroke-foreground"
          strokeWidth="1.6"
        />
      </g>
    </g>
  );
}

/** A tap on the nail, a hurt thumb, and the pointing finger. */
export function Marks() {
  return (
    <g strokeWidth="2.6" fill="none">
      <path
        data-p="finger"
        display="none"
        className="stroke-foreground"
        strokeWidth="4.5"
      />
      <path
        data-p="ping"
        opacity="0"
        className="stroke-brand-action"
        d="M-6-8L-10-14M3-9L4-16M-10 1L-17 0"
      />
      <path
        data-p="ouch"
        opacity="0"
        className="stroke-brand-action"
        strokeWidth="3"
        d="M10-8L17-14M12 2H21M2-12L3-21M10 10L16 16"
      />
    </g>
  );
}

export function Shadows() {
  return (
    <g className="fill-surface">
      <ellipse cx={NAIL.x} cy={FLOOR + 3} rx="40" ry="5" />
    </g>
  );
}
