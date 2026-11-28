import { cn } from "@/lib/cn";
import { FLOOR, HUB, NUTS, SLOTS, TYRE_RADIUS, VIEW } from "./wheel-geometry";

const spokes = [0, 72, 144, 216, 288];

const hexagon = "M4.2 0L2.1 3.64H-2.1L-4.2 0L-2.1-3.64H2.1Z";

/** A wheel nut, drawn round its own centre. */
function Nut({ className }: { className?: string }) {
  return (
    <g className={cn("fill-screen-6", className)}>
      <path d={hexagon} />
      <circle r="1.7" className="fill-screen-3" />
    </g>
  );
}

/** Brake disc and caliper, hidden behind the wheel until it comes off. */
function Hub() {
  const caliper =
    "M190.1 36.6A45 45 0 0 1 190.1 103.4L179.4 91.6A29 29 0 0 0 179.4 48.4Z";

  return (
    <g>
      <circle cx={HUB.x} cy={HUB.y} r="41" className="fill-screen-4" />
      <circle cx={HUB.x} cy={HUB.y} r="37" className="fill-screen-3" />
      <circle
        cx={HUB.x}
        cy={HUB.y}
        r="30"
        strokeWidth="1"
        strokeDasharray="1.5 7.9"
        className="stroke-screen-5"
      />
      {/* A glint that runs round the disc once it is in view. */}
      <circle
        data-wheel="glint"
        cx={HUB.x}
        cy={HUB.y}
        r="39"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="30 215"
        className="invisible stroke-on-screen opacity-0"
      />
      <circle cx={HUB.x} cy={HUB.y} r="19" className="fill-screen-4" />
      {NUTS.map((nut) => (
        <circle
          key={`${nut.x}-${nut.y}`}
          cx={nut.x}
          cy={nut.y}
          r="2.2"
          className="fill-screen-6"
        />
      ))}
      <circle cx={HUB.x} cy={HUB.y} r="4.5" className="fill-screen-5" />
      <g data-wheel="caliper">
        <path d={caliper} className="fill-screen-5" />
        <path
          data-wheel="caliper-lit"
          d={caliper}
          className="invisible fill-screen-accent opacity-0"
        />
        <circle cx="194" cy="52" r="2.6" className="fill-screen-2" />
        <circle cx="194" cy="88" r="2.6" className="fill-screen-2" />
      </g>
    </g>
  );
}

function Wheel() {
  const { x, y } = HUB;

  return (
    <>
      <circle cx={x} cy={y} r={TYRE_RADIUS} className="fill-screen-3" />
      {/* Tread blocks, then the smooth side wall. */}
      <circle
        cx={x}
        cy={y}
        r={TYRE_RADIUS - 2.5}
        strokeWidth="5"
        strokeDasharray="5 3.48"
        className="stroke-screen-2"
      />
      <circle cx={x} cy={y} r="47" className="fill-screen-2" />
      <circle cx={x} cy={y} r="39" className="fill-screen-5" />
      <circle cx={x} cy={y} r="35" className="fill-screen-1" />
      {spokes.map((angle) => (
        <path
          key={angle}
          // Two arms per spoke, widening towards the rim.
          d={`M${x - 8} ${y - 10}L${x - 11} ${y - 36}H${x - 4}L${x} ${y - 20}L${x + 4} ${y - 36}H${x + 11}L${x + 8} ${y - 10}Z`}
          transform={`rotate(${angle + 36} ${x} ${y})`}
          className="fill-screen-5"
        />
      ))}
      <circle cx={x} cy={y} r="19" className="fill-screen-5" />
      <circle cx={x} cy={y} r="4.5" className="fill-screen-3" />
      {NUTS.map((nut) => (
        <circle
          key={`${nut.x}-${nut.y}`}
          cx={nut.x}
          cy={nut.y}
          r="4.6"
          className="fill-screen-2"
        />
      ))}
    </>
  );
}

/** The impact wrench, with the middle of its socket at the origin. */
function Wrench() {
  return (
    <g data-wheel="wrench" className="invisible opacity-0">
      <g transform="scale(0.86)">
        <path
          d="M30 4L47 3L58 37Q59 43 53 44L45 45Q40 45 39 40Z"
          className="fill-screen-4"
        />
        <path
          d="M34 15Q29 18 34 26"
          strokeWidth="3"
          className="stroke-screen-6"
        />
        <rect
          x="19"
          y="-12"
          width="44"
          height="22"
          rx="8"
          className="fill-screen-6"
        />
        <rect
          x="34"
          y="-12"
          width="7"
          height="22"
          className="fill-screen-accent"
        />
        <rect
          x="12"
          y="-7"
          width="9"
          height="13"
          rx="2"
          className="fill-screen-5"
        />
        <rect x="4" y="-3.5" width="9" height="7" className="fill-screen-4" />
        {/* Socket: turns while a nut comes off. */}
        <g data-wheel="socket">
          <circle r="6.2" strokeWidth="2.8" className="stroke-on-screen" />
          <path
            d="M0-7.4V-4.6M6.4 3.7L4 2.3M-6.4 3.7L-4 2.3"
            strokeWidth="1.6"
            className="stroke-screen-2"
          />
        </g>
        {/* Speed marks. */}
        <circle
          data-wheel="whirl"
          r="11"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="9 14.04"
          className="invisible stroke-screen-accent opacity-0"
        />
      </g>
    </g>
  );
}

/**
 * "Take off the wheel": a lifted car's wheel, close enough to work on. As drawn
 * here nothing has been touched yet. The data-wheel hooks drive wheel-scene.ts.
 */
export function WheelDrawing({ className }: { className?: string }) {
  return (
    <svg
      data-wheel="drawing"
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={className}
    >
      <g data-wheel="camera">
        {/* Reaches past the canvas, so camera moves never show an edge. */}
        <rect
          x="-80"
          y={FLOOR}
          width="480"
          height="120"
          className="fill-screen-1"
        />
        <path
          d={`M-80 ${FLOOR}H400`}
          strokeWidth="1"
          className="stroke-screen-3"
        />
        <ellipse
          cx={HUB.x}
          cy={FLOOR + 4}
          rx="96"
          ry="4"
          className="fill-screen"
        />

        {/* Inside the wheel well, then the car body over its edge. */}
        <path
          d="M88 92C88 36 120 5 160 5S232 36 232 92Z"
          className="fill-screen-1"
        />
        {/* Suspension: the spring and strut above the hub, the arm below. */}
        <rect x="154" y="19" width="12" height="23" className="fill-screen-3" />
        <path
          d="M147 22L173 25.5L147 29L173 32.5L147 36L173 39.5"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-screen-4"
        />
        <path
          d="M158 84L118 90"
          strokeWidth="7"
          strokeLinecap="round"
          className="stroke-screen-3"
        />
        <path
          d="M-80-80H400V84Q400 92 392 92H232C232 36 200 5 160 5S88 36 88 92H-72Q-80 92-80 84Z"
          className="fill-screen-2"
        />
        <path
          d="M232 92C232 36 200 5 160 5S88 36 88 92"
          strokeWidth="3"
          className="stroke-screen-4"
        />
        <path
          d="M-80 76H86M234 76H400"
          strokeWidth="1.5"
          className="stroke-screen-3"
        />
        <path
          d="M268-80V76M46-80V76"
          strokeWidth="1"
          className="stroke-screen-3"
        />

        <Hub />

        <ellipse
          data-wheel="shadow"
          cx={HUB.x}
          cy={FLOOR + 3}
          rx="34"
          ry="3.5"
          className="fill-screen opacity-60"
        />
        {/* Outer group travels, the middle one squashes, the inner one rolls. */}
        <g data-wheel="travel">
          <g data-wheel="squash">
            <g data-wheel="roll">
              <Wheel />
              {NUTS.map((nut, index) => (
                <g key={index} transform={`translate(${nut.x} ${nut.y})`}>
                  <g data-wheel="seated">
                    <Nut />
                  </g>
                </g>
              ))}
            </g>
          </g>
        </g>

        {[
          [-40, 4],
          [-33, 7],
          [-24, 5],
          [24, 5],
          [33, 7],
          [41, 3.5],
        ].map(([offset, radius]) => (
          <circle
            key={offset}
            data-wheel="dust"
            data-offset={offset}
            r={radius}
            className="invisible fill-screen-5 opacity-0"
          />
        ))}
        {/* Flashes where a nut breaks free. */}
        <g data-wheel="burst" className="invisible opacity-0">
          <path
            d="M0-8V-13M7-4L11.3-6.5M7 4L11.3 6.5M0 8V13M-7 4L-11.3 6.5M-7-4L-11.3-6.5"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="stroke-on-screen"
          />
        </g>
        <Wrench />
      </g>

      {/* Collected nuts. Outside the camera, so they stay put while it moves. */}
      <g>
        {SLOTS.map((slot, index) => (
          <g key={index} transform={`translate(${slot.x} ${slot.y})`}>
            <path
              data-wheel="slot"
              d={hexagon}
              strokeWidth="1.2"
              strokeLinejoin="round"
              className="invisible stroke-screen-5 opacity-0"
            />
            <circle
              data-wheel="ping"
              r="6"
              strokeWidth="1.2"
              className="invisible stroke-screen-accent opacity-0"
            />
          </g>
        ))}
        {/* Trails: two fading copies follow each nut. */}
        {SLOTS.flatMap((_, index) =>
          [0, 1].map((trail) => (
            <g
              key={`${index}-${trail}`}
              data-wheel="ghost"
              className="invisible opacity-0"
            >
              <path d={hexagon} className="fill-screen-accent" />
            </g>
          )),
        )}
        <g transform={`translate(${SLOTS[4].x + 18} ${SLOTS[4].y})`}>
          <g data-wheel="done" className="invisible opacity-0">
            <circle r="7" className="fill-screen-accent" />
            <path
              data-wheel="tick"
              d="M-3.2 0.2L-0.9 2.5L3.4-2.2"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-on-screen"
            />
          </g>
        </g>
        {SLOTS.map((_, index) => (
          <g key={index} data-wheel="flying" className="invisible opacity-0">
            <Nut />
            <g data-wheel="collected" className="invisible opacity-0">
              <Nut className="fill-screen-accent" />
            </g>
          </g>
        ))}
      </g>

      <rect
        data-wheel="veil"
        width={VIEW.width}
        height={VIEW.height}
        className="invisible fill-screen opacity-0"
      />
    </svg>
  );
}
