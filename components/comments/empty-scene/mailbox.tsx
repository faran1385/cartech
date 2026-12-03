import { FLOOR } from "@/components/character/math";

/**
 * A classic rural post-box: rounded red front, deeper side shell, raised
 * collection flag, metal latch and a timber post. The front hatch is the
 * moving part; the dark inset behind it is the empty interior.
 */
export function Mailbox() {
  const top = FLOOR - 124;
  const bottom = FLOOR - 64;

  return (
    <g stroke="#171717" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Timber post, set behind the box. */}
      <path
        d={`M296 ${bottom}H316V${FLOOR}H296Z`}
        fill="#b77b4e"
      />
      <path
        d={`M316 ${bottom}L326 ${bottom - 4}V${FLOOR - 3}L316 ${FLOOR}Z`}
        fill="#80502f"
      />
      <path d={`M310 ${bottom}V${FLOOR}`} stroke="#8f5b38" strokeWidth="1.5" fill="none" />

      {/* The right-hand depth and curved roof of the metal housing. */}
      <path
        d={`M331 ${top + 9}L357 ${top + 1}V${bottom - 8}L338 ${bottom}H326Z`}
        fill="#c92d38"
      />
      <path
        d={`M307 ${top + 2}L331 ${top + 9}L357 ${top + 1}L332 ${top - 8}Z`}
        fill="#ff6467"
      />
      <path
        d={`M341 ${top + 14}L350 ${top + 10}V${bottom - 13}`}
        fill="none"
        stroke="#a51f2b"
        strokeWidth="1.6"
      />

      {/* The dark opening only becomes visible as the front hatch swings away. */}
      <path
        data-p="mailInside"
        d={`M278 ${bottom - 2}V${FLOOR - 101}C278 ${FLOOR - 119} 291 ${top + 5} 307 ${top + 5}C324 ${top + 5} 337 ${FLOOR - 119} 337 ${FLOOR - 101}V${bottom - 2}Z`}
        fill="#641c25"
        stroke="#171717"
        opacity="0"
      />
      <path
        d={`M284 ${bottom - 5}V${FLOOR - 101}C284 ${FLOOR - 122} 330 ${FLOOR - 122} 331 ${FLOOR - 101}`}
        fill="none"
        stroke="#ff7778"
        strokeWidth="2"
        opacity="0.8"
      />

      {/* Front door: a single arched panel hinged along its lower edge. */}
      <g data-p="mailDoor">
        <path
          d={`M274 ${bottom}V${FLOOR - 101}C274 ${FLOOR - 119} 289 ${top} 307 ${top}C326 ${top} 341 ${FLOOR - 119} 341 ${FLOOR - 101}V${bottom}Z`}
          fill="#ef4148"
          stroke="#171717"
          strokeWidth="2.8"
        />
        <path
          d={`M281 ${bottom - 6}V${FLOOR - 101}C281 ${FLOOR - 115} 293 ${top + 7} 307 ${top + 7}C322 ${top + 7} 334 ${FLOOR - 115} 334 ${FLOOR - 101}V${bottom - 6}`}
          fill="none"
          stroke="#b92330"
          strokeWidth="2"
        />
        <path
          d={`M281 ${FLOOR - 105}C285 ${FLOOR - 119} 296 ${top + 8} 309 ${top + 8}`}
          fill="none"
          stroke="#ff7778"
          strokeWidth="2.3"
        />

        {/* Pale name plate on the lower half of the door. */}
        <rect
          x="287"
          y={FLOOR - 96}
          width="42"
          height="14"
          rx="1.5"
          fill="#e9e9e5"
          stroke="#171717"
          strokeWidth="2"
        />
        <path
          d={`M292 ${FLOOR - 91}H324`}
          fill="none"
          stroke="#9a9a96"
          strokeWidth="1"
        />

        {/* A small metal clasp at the top-left, where the character grabs. */}
        <g data-p="mailLatch">
          <path
            d={`M288 ${top + 5}Q288 ${top + 1} 292 ${top + 1}H296Q300 ${top + 1} 300 ${top + 5}V${FLOOR - 105}H288Z`}
            fill="#c5c9ca"
            stroke="#171717"
            strokeWidth="2"
          />
          <path
            d={`M292 ${top + 5}V${FLOOR - 106}`}
            fill="none"
            stroke="#f6f7f5"
            strokeWidth="1.5"
          />
          <circle cx="294" cy={FLOOR - 107} r="2" fill="#777d80" stroke="#171717" strokeWidth="1.2" />
        </g>

        {/* Lower hinge barrels. */}
        <circle cx="282" cy={bottom - 2} r="2.5" fill="#bfc3c4" />
        <circle cx="334" cy={bottom - 2} r="2.5" fill="#bfc3c4" />
      </g>

      {/* Raised red collection flag and its metal pivot on the right side. */}
      <g data-p="mailFlag">
        <path
          d={`M350 ${FLOOR - 91}L350 ${FLOOR - 147}`}
          fill="none"
          stroke="#171717"
          strokeWidth="5"
        />
        <path
          d={`M350 ${FLOOR - 91}L350 ${FLOOR - 147}`}
          fill="none"
          stroke="#c3c6c6"
          strokeWidth="1.8"
        />
        <path
          d={`M350 ${FLOOR - 147}L369 ${FLOOR - 149}V${FLOOR - 132}L350 ${FLOOR - 129}Z`}
          fill="#f0444a"
          stroke="#171717"
          strokeWidth="2.2"
        />
        <path
          d={`M353 ${FLOOR - 144}L366 ${FLOOR - 145}`}
          fill="none"
          stroke="#ff8586"
          strokeWidth="1.5"
        />
        <circle cx="350" cy={FLOOR - 91} r="5" fill="#c5c9ca" />
        <circle cx="350" cy={FLOOR - 91} r="1.8" fill="#52585b" stroke="none" />
      </g>

      {/* Small fasteners along the visible side panel. */}
      <g fill="#c9cccb" strokeWidth="1.5">
        <circle cx="345" cy={FLOOR - 76} r="1.8" />
        <circle cx="350" cy={FLOOR - 86} r="1.8" />
        <circle cx="355" cy={FLOOR - 96} r="1.8" />
      </g>
    </g>
  );
}
