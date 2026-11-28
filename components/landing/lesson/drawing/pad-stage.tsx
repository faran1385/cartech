import { PAD_STAGE } from "../geometry";
import { PadFace } from "./brake";

/** Segments of the thickness gauge, from the bottom up. */
const segments = [0, 1, 2, 3, 4].map((index) => PAD_STAGE.y + 20 - index * 8);
const gaugeX = PAD_STAGE.x - 38;

/** A pad seen edge on: its steel plate, with the friction material to the left. */
function PadSide({ thickness, tone }: { thickness: number; tone: string }) {
  return (
    <>
      <path d="M0-26H1V-32H6V-26H7V26H6V32H1V26H0Z" className="fill-screen-6" />
      <path
        d={`M0-23H${3 - thickness}L${-thickness} -20V20L${3 - thickness} 23H0Z`}
        className={tone}
      />
    </>
  );
}

/**
 * The old and new pads held up side on, next to a thickness gauge. Everything
 * else is dimmed while they are compared.
 */
export function PadStage() {
  return (
    <>
      <rect
        data-lesson="dim"
        x="-400"
        y="-250"
        width="1300"
        height="620"
        className="invisible fill-screen opacity-0"
      />
      <g>
        {segments.map((y) => (
          <g key={y}>
            <rect
              data-lesson="gauge-slot"
              x={gaugeX - 8}
              y={y}
              width="16"
              height="5.5"
              rx="1.5"
              strokeWidth="1"
              className="invisible stroke-screen-5 opacity-0"
            />
            <rect
              data-lesson="gauge-full"
              x={gaugeX - 8}
              y={y}
              width="16"
              height="5.5"
              rx="1.5"
              className="invisible fill-screen-success opacity-0"
            />
          </g>
        ))}
        <rect
          data-lesson="gauge-low"
          x={gaugeX - 8}
          y={segments[0]}
          width="16"
          height="5.5"
          rx="1.5"
          className="invisible fill-screen-warning opacity-0"
        />
        <g transform={`translate(${gaugeX} ${PAD_STAGE.y - 22})`}>
          <g data-lesson="warning" className="invisible opacity-0">
            <path
              d="M0-7L8 7H-8Z"
              strokeWidth="3"
              strokeLinejoin="round"
              className="fill-screen-warning stroke-screen-warning"
            />
            <path
              d="M0-2V1.5M0 4.4V4.5"
              strokeWidth="2.1"
              strokeLinecap="round"
              className="stroke-screen"
            />
          </g>
        </g>
      </g>

      {/* Each pad flips between its face (on the disc) and its edge. */}
      <g data-lesson="worn" className="invisible opacity-0">
        <g data-lesson="worn-face">
          <PadFace className="fill-screen-3" />
        </g>
        <g data-lesson="worn-side" className="invisible opacity-0">
          <PadSide thickness={4} tone="fill-screen-warning" />
          <circle
            data-lesson="worn-ping"
            cx="-2"
            r="12"
            strokeWidth="1.2"
            className="invisible stroke-screen-warning opacity-0"
          />
        </g>
      </g>
      <g data-lesson="fresh" className="invisible opacity-0">
        <g data-lesson="fresh-face" className="invisible opacity-0">
          <PadFace className="fill-screen-accent" />
        </g>
        <g data-lesson="fresh-side">
          <PadSide thickness={16} tone="fill-screen-accent" />
          <path d="M-16 0H-7" strokeWidth="1.6" className="stroke-screen" />
        </g>
      </g>
    </>
  );
}
