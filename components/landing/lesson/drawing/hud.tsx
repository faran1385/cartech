import { BOLT_SLOTS, NUT_SLOTS, VIEW } from "../geometry";
import { Bolt, Nut, hexagon } from "./parts";

function Tray({
  name,
  slots,
  part: Part,
}: {
  name: "nut" | "bolt";
  slots: { x: number; y: number }[];
  part: typeof Nut;
}) {
  return (
    <>
      {slots.map((slot, index) => (
        <g key={index} transform={`translate(${slot.x} ${slot.y})`}>
          <path
            data-lesson={`${name}-slot`}
            d={hexagon}
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="invisible stroke-screen-5 opacity-0"
          />
          <circle
            data-lesson={`${name}-ping`}
            r="6"
            strokeWidth="1.2"
            className="invisible stroke-screen-accent opacity-0"
          />
        </g>
      ))}
      {slots.map((_, index) => (
        <g
          key={index}
          data-lesson={`${name}-flying`}
          className="invisible opacity-0"
        >
          <Part />
          <g data-lesson={`${name}-collected`} className="invisible opacity-0">
            <Part className="fill-screen-accent" />
          </g>
        </g>
      ))}
    </>
  );
}

/** What stays put while the camera moves: collected parts and the checks. */
export function Hud() {
  const last = NUT_SLOTS[NUT_SLOTS.length - 1];

  return (
    <g>
      {/* Trails: two fading copies follow each nut. */}
      {NUT_SLOTS.flatMap((_, index) =>
        [0, 1].map((trail) => (
          <g
            key={`${index}-${trail}`}
            data-lesson="ghost"
            className="invisible opacity-0"
          >
            <path d={hexagon} className="fill-screen-accent" />
          </g>
        )),
      )}
      <g transform={`translate(${last.x + 18} ${last.y})`}>
        <g data-lesson="done" className="invisible opacity-0">
          <circle r="7" className="fill-screen-accent" />
          <path
            data-lesson="tick"
            d="M-3.2 0.2L-0.9 2.5L3.4-2.2"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-on-screen"
          />
        </g>
      </g>
      <Tray name="nut" slots={NUT_SLOTS} part={Nut} />
      <Tray name="bolt" slots={BOLT_SLOTS} part={Bolt} />

      {/* The test is passed. */}
      <g transform={`translate(${VIEW.width / 2} 74)`}>
        <circle
          data-lesson="success-ring"
          r="19"
          strokeWidth="2"
          className="invisible stroke-screen-success opacity-0"
        />
        <g data-lesson="success" className="invisible opacity-0">
          <circle r="19" className="fill-screen-success" />
          <path
            data-lesson="success-tick"
            d="M-8.5 0.5L-2.5 6.5L9-5.5"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-screen"
          />
        </g>
      </g>
    </g>
  );
}
