import { HUB, NUTS, BOLTS, PAD_SEAT, hose } from "../geometry";
import { Bolt } from "./parts";

const caliper =
  "M190.1 36.6A45 45 0 0 1 190.1 103.4L179.4 91.6A29 29 0 0 0 179.4 48.4Z";

/** The disc and hub, which spin together in the test. */
function Rotor() {
  const { x, y } = HUB;

  return (
    <g data-lesson="rotor">
      <circle cx={x} cy={y} r="41" className="fill-screen-4" />
      <circle cx={x} cy={y} r="37" className="fill-screen-3" />
      <circle
        cx={x}
        cy={y}
        r="30"
        strokeWidth="1"
        strokeDasharray="1.5 7.9"
        className="stroke-screen-5"
      />
      {/* A glint that runs round the disc once it is in view. */}
      <circle
        data-lesson="glint"
        cx={x}
        cy={y}
        r="39"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="30 215"
        className="invisible stroke-on-screen opacity-0"
      />
      <circle cx={x} cy={y} r="19" className="fill-screen-4" />
      {NUTS.map((nut) => (
        <circle
          key={`${nut.x}-${nut.y}`}
          cx={nut.x}
          cy={nut.y}
          r="2.2"
          className="fill-screen-6"
        />
      ))}
      <circle cx={x} cy={y} r="4.5" className="fill-screen-5" />
    </g>
  );
}

/**
 * A brake pad seen face on, drawn round its own centre: a steel plate with the
 * friction material on it.
 */
export function PadFace({ className }: { className: string }) {
  return (
    <>
      <path
        d="M-10.1-16.8L-1.8-22.4A40 40 0 0 1-1.8 22.4L-10.1 16.8A30 30 0 0 0-10.1-16.8Z"
        className="fill-screen-6"
      />
      <path
        d="M-6.9-14.9L-1.3-17.9A38.2 38.2 0 0 1-1.3 17.9L-6.9 14.9A31.8 31.8 0 0 0-6.9-14.9Z"
        className={className}
      />
      <path d="M-3.4 0H3" strokeWidth="1.2" className="stroke-screen-2" />
    </>
  );
}

export function Disc() {
  return (
    <>
      <Rotor />
      {/* Speed arcs, while the disc spins. */}
      <circle
        data-lesson="blur"
        cx={HUB.x}
        cy={HUB.y}
        r="34.5"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="42 30.26"
        className="invisible stroke-screen-accent opacity-0"
      />
      <g transform={`translate(${PAD_SEAT.x} ${PAD_SEAT.y})`}>
        <g data-lesson="seat-worn">
          <PadFace className="fill-screen-3" />
          <g data-lesson="seat-lit" className="invisible opacity-0">
            <PadFace className="fill-screen-accent" />
          </g>
        </g>
        <g data-lesson="seat-fresh" className="invisible opacity-0">
          <PadFace className="fill-screen-accent" />
        </g>
      </g>
    </>
  );
}

/** The caliper with its hose and bolts, and the hook it hangs from. */
export function Caliper() {
  return (
    <>
      <path
        data-lesson="hose"
        d={hose()}
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-screen-4"
      />
      {/* Outer group moves, the next pulses, the inner one swings. */}
      <g data-lesson="caliper">
        <g data-lesson="caliper-pulse">
          <g data-lesson="swing">
            <path d={caliper} className="fill-screen-5" />
            <path
              data-lesson="caliper-lit"
              d={caliper}
              className="invisible fill-screen-accent opacity-0"
            />
            {BOLTS.map((bolt, index) => (
              <g key={index} transform={`translate(${bolt.x} ${bolt.y})`}>
                <circle r="2.6" className="fill-screen-2" />
                <g data-lesson="bolt">
                  <Bolt />
                </g>
              </g>
            ))}
          </g>
        </g>
      </g>
      <g data-lesson="hook" className="invisible opacity-0">
        <path
          d="M222-80V44A3.5 3.5 0 0 1 215 44V41"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="stroke-screen-6"
        />
      </g>
    </>
  );
}
