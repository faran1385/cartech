import { FLOOR, HUB, NUTS, REAR_HUB, REST, SHOTS, VIEW } from "./geometry";
import { Caliper, Disc } from "./drawing/brake";
import { Arm, Body, Floor, Wells } from "./drawing/car";
import { Hud } from "./drawing/hud";
import { PadStage } from "./drawing/pad-stage";
import { Nut } from "./drawing/parts";
import { Jack, Ratchet, Wrench } from "./drawing/tools";
import { Wheel } from "./drawing/wheel";

/** Puffs thrown up when the wheel lands: offset from its centre, and radius. */
const dust = [
  [-40, 4],
  [-33, 7],
  [-24, 5],
  [24, 5],
  [33, 7],
  [41, 3.5],
];

const nutsAround = (offset: { x: number; y: number }, name?: string) =>
  NUTS.map((nut, index) => (
    <g
      key={index}
      transform={`translate(${nut.x - HUB.x + offset.x} ${nut.y - HUB.y + offset.y})`}
    >
      <g data-lesson={name}>
        <Nut />
      </g>
    </g>
  ));

/**
 * "Replacing brake pads" as one continuous drawing: the car, the parts that come
 * off it and the tools. As drawn here the car is at rest and nothing has been
 * touched. The data-lesson hooks drive lesson-scene.ts.
 */
export function LessonDrawing({ className }: { className?: string }) {
  const { x, y, scale } = SHOTS.wholeCar;
  const rest = `translate(0 ${REST.ride})`;

  return (
    <svg
      data-lesson="drawing"
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={className}
    >
      <g
        data-lesson="camera"
        transform={`matrix(${scale} 0 0 ${scale} ${x} ${y})`}
      >
        <g data-lesson="shake">
          <Floor />
          {/* Everything that drives away together in the test. */}
          <g data-lesson="car">
            <ellipse
              cx="300"
              cy={FLOOR + 4}
              rx="262"
              ry="4.5"
              className="fill-screen"
            />
            <Wells />
            <Arm />
            <Body />
            <g data-lesson="rear-roll">
              <Wheel {...REAR_HUB} />
              {nutsAround(REAR_HUB)}
            </g>
            <g data-lesson="ride" transform={rest}>
              <Disc />
              <Caliper />
            </g>
            <ellipse
              data-lesson="shadow"
              cx={HUB.x}
              cy={FLOOR + 3}
              rx="34"
              ry="3.5"
              className="fill-screen opacity-60"
            />
            <g data-lesson="ride" transform={rest}>
              {/* Outer group travels, the middle squashes, the inner rolls. */}
              <g data-lesson="travel">
                <g data-lesson="squash">
                  <g data-lesson="roll">
                    <Wheel {...HUB} />
                    {nutsAround(HUB, "seated")}
                  </g>
                </g>
              </g>
            </g>
          </g>
          <Jack />
          {/* Chevrons that show the car rising. */}
          <g data-lesson="rise" className="invisible opacity-0">
            <path
              d="M251 70L262 60L273 70M251 83L262 73L273 83"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-screen-accent"
            />
          </g>
          {dust.map(([offset, radius]) => (
            <circle
              key={offset}
              data-lesson="dust"
              data-offset={offset}
              r={radius}
              className="invisible fill-screen-5 opacity-0"
            />
          ))}
          <PadStage />
          {/* Flashes where a part breaks free or clicks home. */}
          <g data-lesson="burst" className="invisible opacity-0">
            <path
              d="M0-8V-13M7-4L11.3-6.5M7 4L11.3 6.5M0 8V13M-7 4L-11.3 6.5M-7-4L-11.3-6.5"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="stroke-on-screen"
            />
          </g>
          <Wrench />
          <Ratchet />
        </g>
      </g>

      <Hud />

      <rect
        data-lesson="veil"
        width={VIEW.width}
        height={VIEW.height}
        className="invisible fill-screen opacity-0"
      />
    </svg>
  );
}
