import { NUTS, HUB, TYRE_RADIUS, type Point } from "../geometry";

const spokes = [0, 72, 144, 216, 288];

/** Tyre and rim, without the nuts. */
export function Wheel({ x, y }: Point) {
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
          cx={nut.x - HUB.x + x}
          cy={nut.y - HUB.y + y}
          r="4.6"
          className="fill-screen-2"
        />
      ))}
    </>
  );
}
