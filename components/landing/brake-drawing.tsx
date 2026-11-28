/** Spokes and wheel-nut holes sit every 72 degrees round the hub at (120, 64). */
const fifths = [0, 72, 144, 216, 288];

const pad = "M161.5 36A50 50 0 0 1 161.5 92L154 86.9A41 41 0 0 0 154 41.1Z";

/**
 * The brake job in the course video: wheel, disc, pads and caliper on a car
 * that gets lifted. As drawn here it is paused with the caliper coming off.
 * The data-brake hooks drive the animation in phones/scenes/player.ts.
 */
export function BrakeDrawing({ className }: { className?: string }) {
  return (
    <svg
      data-brake="drawing"
      viewBox="0 0 240 136"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M44 130H196" className="opacity-40" />
      <g data-brake="car">
        <circle cx="120" cy="64" r="52" />
        <circle cx="120" cy="64" r="40" className="opacity-30" />
        <circle cx="120" cy="64" r="17" />
        <g data-brake="holes">
          {fifths.map((angle) => (
            <circle
              key={angle}
              cx="120"
              cy="37"
              r="3"
              transform={`rotate(${angle} 120 64)`}
            />
          ))}
        </g>
        <path data-brake="old-pad" d={pad} className="fill-screen" />
        <path
          data-brake="new-pad"
          d={pad}
          className="invisible fill-screen-accent stroke-screen-accent opacity-0"
        />
        <g
          data-brake="caliper"
          transform="translate(26 0)"
          className="stroke-screen-accent"
        >
          <path
            d="M161.7 20.8A60 60 0 0 1 161.7 107.2L145 89.9A36 36 0 0 0 145 38.1Z"
            className="fill-screen"
          />
          <circle cx="167" cy="45" r="3" />
          <circle cx="167" cy="83" r="3" />
        </g>
        <g data-brake="wheel" className="invisible opacity-0">
          <circle cx="120" cy="64" r="62" className="fill-screen" />
          <circle cx="120" cy="64" r="46" />
          <circle cx="120" cy="64" r="11" />
          {fifths.map((angle) => (
            <path
              key={angle}
              d="M115 53L112 19M125 53L128 19"
              transform={`rotate(${angle} 120 64)`}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
