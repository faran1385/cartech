import { FLOOR } from "@/components/character/math";
import { SCREEN_X, STOOL_X } from "./pose";

/** A folding stool. Origin: the floor under its middle. */
export function Stool({ layer }: { layer: "stoolBack" | "stoolFront" }) {
  return (
    <g data-p={layer}>
      <g data-p="stool">
        <path
          data-p="stoolLegs"
          className="stroke-foreground"
          strokeWidth="3"
          fill="none"
        />
        <path
          data-p="stoolSeat"
          className="stroke-foreground"
          strokeWidth="9"
          fill="none"
        />
        <path
          data-p="stoolSeat"
          className="stroke-brand-action"
          strokeWidth="5"
          fill="none"
        />
      </g>
    </g>
  );
}

/**
 * The screen on its stand, drawn behind him or in front of him.
 * Origin: the floor under its middle.
 */
export function Screen({ layer }: { layer: "screenBack" | "screenFront" }) {
  return (
    <g data-p={layer}>
      <g data-p="screen" strokeWidth="2.4">
        <path d="M0-56V-4M-24-2H24" className="stroke-foreground" />
        <rect
          x="-48"
          y="-118"
          width="96"
          height="62"
          rx="8"
          className="fill-background stroke-foreground"
        />
        <rect
          x="-42"
          y="-112"
          width="84"
          height="50"
          rx="3"
          className="fill-surface stroke-muted"
          strokeWidth="1.2"
        />
        <g
          data-p="play"
          opacity="0"
          className="stroke-brand-action"
          fill="none"
        >
          <circle cy="-90" r="15" strokeDasharray="5 6" />
          <path d="M-4-97V-83L8-90Z" strokeDasharray="3 4" />
        </g>
        <rect
          data-p="bar"
          opacity="0"
          x="-30"
          y="-71"
          width="60"
          height="5"
          rx="2.5"
          className="stroke-brand-action"
          strokeWidth="1.8"
          fill="none"
        />
      </g>
    </g>
  );
}

export function Remote() {
  return (
    <g data-p="remote" display="none">
      <rect
        x="-4.5"
        y="-10"
        width="9"
        height="20"
        rx="3"
        className="fill-background stroke-foreground"
        strokeWidth="2.2"
      />
      <circle cy="-5" r="2" className="fill-brand-action" />
      <path d="M-1.5 1H1.5M-1.5 5H1.5" className="stroke-muted" />
    </g>
  );
}

/** A plug on a cable that goes nowhere. */
export function Plug() {
  return (
    <g data-p="cable" display="none">
      <path
        data-p="cord"
        className="stroke-foreground"
        strokeWidth="3"
        fill="none"
      />
      <path
        data-p="cordEnd"
        d="M0 0L-5-3M0 0L-6 1M0 0L-3 4"
        className="stroke-brand-action"
        strokeWidth="2"
      />
      <g data-p="plug" className="stroke-foreground" strokeWidth="2.2">
        <path d="M-3-6V-12M3-6V-12" />
        <rect
          x="-7"
          y="-7"
          width="14"
          height="11"
          rx="3"
          className="fill-brand-action"
        />
      </g>
    </g>
  );
}

/** Marks for a button press and for a whack. */
export function Marks() {
  return (
    <g className="stroke-brand-action" strokeWidth="2.6" fill="none">
      <path data-p="signal" opacity="0" d="M0-5Q4 0 0 5M5-9Q12 0 5 9" />
      <path
        data-p="hit"
        opacity="0"
        d={`M${SCREEN_X - 54} 124L${SCREEN_X - 67} 129M${SCREEN_X - 51} 130L${SCREEN_X - 59} 141M${SCREEN_X - 44} 130L${SCREEN_X - 45} 144`}
        strokeWidth="3.5"
      />
    </g>
  );
}

export function Shadows() {
  return (
    <g className="fill-surface">
      <ellipse cx={SCREEN_X} cy={FLOOR + 3} rx="36" ry="5" />
      <ellipse
        data-p="stoolShadow"
        opacity="0"
        cx={STOOL_X}
        cy={FLOOR + 3}
        rx="24"
        ry="5"
      />
    </g>
  );
}
