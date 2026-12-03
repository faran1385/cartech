import { FLOOR } from "@/components/character/math";
import { BOX } from "./pose";

/**
 * The suggestion box. Origin: its middle. The flap on the front hinges at the
 * bottom and drops open to show the empty inside; the slot is in the lid.
 */
export function Box() {
  return (
    <g data-p="box">
      <rect
        x="-34"
        y="-30"
        width="68"
        height="60"
        rx="4"
        className="fill-surface stroke-foreground"
        strokeWidth="2.4"
      />
      {/* The inside: nothing in it, a little shaded at the top. */}
      <rect
        x="-27"
        y="-24"
        width="54"
        height="50"
        rx="2"
        className="fill-background stroke-foreground"
        strokeWidth="1.8"
      />
      <rect
        x="-27"
        y="-24"
        width="54"
        height="14"
        rx="2"
        className="fill-foreground"
        opacity="0.08"
      />
      {/* The first note, once it has fallen in. */}
      <g data-p="inside" display="none">
        <path
          d="M-8-6H8V6H-8Z"
          className="fill-background stroke-foreground"
          strokeWidth="1.6"
        />
        <path
          d="M-4-2H4M-4 2H2"
          className="stroke-brand-action"
          strokeWidth="1.4"
          fill="none"
        />
      </g>
      <g data-p="web" className="stroke-muted" strokeWidth="1.2" fill="none">
        <path d="M-26-23L-8-7M-26-23L-14-3M-26-23L2-20M-24-14Q-18-12-14-18M-20-9Q-12-6-8-14M-12-21Q-9-15-4-17" />
      </g>
      <g data-p="flap">
        <rect
          x="-27"
          y="-50"
          width="54"
          height="50"
          rx="3"
          className="fill-elevated stroke-foreground"
          strokeWidth="2"
        />
        {/* A speech bubble: this box is for what people have to say. */}
        <path
          d="M-9-38H9Q13-38 13-34V-26Q13-22 9-22H1L-5-16V-22H-9Q-13-22-13-26V-34Q-13-38-9-38Z"
          className="stroke-brand-action"
          strokeWidth="2.4"
          fill="none"
        />
        <circle
          cx="-18"
          cy="-44"
          r="2.6"
          className="fill-foreground stroke-foreground"
        />
      </g>
      <rect
        x="-38"
        y="-36"
        width="76"
        height="8"
        rx="3"
        className="fill-brand-action stroke-foreground"
        strokeWidth="2.4"
      />
      <path d="M-21-32H5" className="stroke-foreground" strokeWidth="3" />
    </g>
  );
}

/** The post and foot the box stands on. */
export function Stand() {
  const top = FLOOR - BOX.height + 26;
  return (
    <g className="fill-surface stroke-foreground" strokeWidth="2.4">
      <rect x={BOX.x - 5} y={top} width="10" height={FLOOR - top} />
      <rect x={BOX.x - 24} y={FLOOR - 5} width="48" height="5" rx="2.5" />
    </g>
  );
}

/** A folded note with a few lines on it. Origin: the middle of its top edge. */
export function Note() {
  return (
    <g data-p="note" display="none">
      <path
        d="M-10-1H10V25H-10Z"
        className="fill-background stroke-foreground"
        strokeWidth="1.8"
      />
      <path
        d="M-6 5H6M-6 10H4M-6 15H5M-6 20H3"
        className="stroke-brand-action"
        strokeWidth="1.6"
        fill="none"
      />
    </g>
  );
}

/**
 * The torch. Origin: the grip, and it points to the right. The beam is drawn
 * with it, so it follows wherever the torch is aimed.
 */
export function Torch() {
  return (
    <g data-p="torch">
      <path
        data-p="beam"
        d="M24-4L76-17L76 17L24 4Z"
        className="fill-brand"
        opacity="0"
      />
      <rect
        x="-4"
        y="-4"
        width="21"
        height="8"
        rx="2"
        className="fill-brand-action stroke-foreground"
        strokeWidth="1.8"
      />
      <path
        d="M16-7H25L22 7H16Z"
        className="fill-foreground stroke-foreground"
        strokeWidth="1.8"
      />
      <ellipse
        data-p="grip"
        rx="6"
        ry="6"
        className="fill-background stroke-foreground"
        strokeWidth="2.2"
      />
    </g>
  );
}

const PUFFS = 5;

/** Dust that comes out of the box when the flap drops open. */
export function Dust() {
  return (
    <g className="fill-muted" opacity="0.7">
      {Array.from({ length: PUFFS }, (_, i) => (
        <circle key={i} data-p={`dust${i}`} r="3" opacity="0" />
      ))}
    </g>
  );
}

/** Sparks round the slot when the note goes in. */
export function Marks() {
  return (
    <path
      data-p="ping"
      opacity="0"
      className="stroke-brand-action"
      strokeWidth="2.8"
      fill="none"
      d="M-14-6L-20-12M-4-9L-4-17M6-6L12-12"
    />
  );
}

export function Shadows() {
  return (
    <g className="fill-surface">
      <ellipse cx={BOX.x} cy={FLOOR + 3} rx="30" ry="5" />
    </g>
  );
}

export { PUFFS };
