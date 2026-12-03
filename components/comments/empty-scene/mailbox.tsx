import { FLOOR } from "@/components/character/math";

/**
 * A traditional post-mounted mailbox: arched front, deep side wall,
 * raised collection flag and a simple post. All surfaces use the site theme.
 */
export function Mailbox() {
  const top = FLOOR - 146;
  const bottom = FLOOR - 68;
  const hingeY = bottom;

  return (
    <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Post sits behind the body. */}
      <path
        d={`M294 ${bottom - 2}H314V${FLOOR}H294Z`}
        className="fill-surface stroke-foreground"
      />
      <path
        d={`M314 ${bottom - 2}L324 ${bottom - 7}V${FLOOR - 3}L314 ${FLOOR}Z`}
        className="fill-background stroke-muted"
      />
      <path d={`M308 ${bottom}V${FLOOR}`} className="stroke-muted" strokeWidth="1.4" fill="none" />

      {/* The side wall gives the box its unmistakable depth. */}
      <path
        d={`M340 ${top + 31}C340 ${top + 12} 352 ${top + 5} 366 ${top + 1}V${bottom - 9}L340 ${bottom}Z`}
        className="fill-background stroke-foreground"
      />
      <path
        d={`M305 ${top + 2}C327 ${top - 2} 348 ${top - 1} 366 ${top + 1}L340 ${top + 31}C330 ${top + 14} 318 ${top + 5} 305 ${top + 2}Z`}
        className="fill-surface stroke-foreground"
      />
      <path
        d={`M348 ${top + 22}L357 ${top + 17}V${bottom - 15}`}
        className="stroke-muted"
        strokeWidth="1.5"
        fill="none"
      />

      {/* Empty interior, revealed when the front door swings down. */}
      <path
        data-p="mailInside"
        d={`M276 ${bottom - 3}V${top + 37}C276 ${top + 14} 288 ${top + 1} 305 ${top + 1}C322 ${top + 1} 334 ${top + 14} 334 ${top + 37}V${bottom - 3}Z`}
        className="fill-background stroke-foreground"
        opacity="0"
      />

      {/* Arched front hatch. Its lower edge is the hinge. */}
      <g data-p="mailDoor">
        <path
          d={`M270 ${bottom}V${top + 39}C270 ${top + 15} 285 ${top} 305 ${top}C325 ${top} 340 ${top + 15} 340 ${top + 39}V${bottom}Z`}
          className="fill-surface stroke-foreground"
          strokeWidth="2.8"
        />
        <path
          d={`M277 ${bottom - 6}V${top + 40}C277 ${top + 20} 289 ${top + 7} 305 ${top + 7}C321 ${top + 7} 333 ${top + 20} 333 ${top + 40}V${bottom - 6}`}
          className="stroke-muted"
          fill="none"
          strokeWidth="1.6"
        />

        {/* Name plate and small latch detail. */}
        <rect
          x="290"
          y={bottom - 23}
          width="31"
          height="10"
          rx="1.5"
          className="fill-background stroke-muted"
          strokeWidth="1.6"
        />
        <path
          d={`M294 ${bottom - 18}H317`}
          className="stroke-muted"
          strokeWidth="1"
          fill="none"
        />
        <g data-p="mailLatch">
          <path
            d={`M281 ${top + 43}V${top + 32}Q281 ${top + 27} 286 ${top + 27}H290Q295 ${top + 27} 295 ${top + 32}V${top + 43}Z`}
            className="fill-background stroke-foreground"
            strokeWidth="1.8"
          />
          <circle cx="288" cy={top + 34} r="1.8" className="fill-brand-action stroke-foreground" strokeWidth="1" />
        </g>

        {/* Two understated hinge caps along the lower edge. */}
        <circle cx="279" cy={hingeY - 2} r="2.2" className="fill-background stroke-muted" strokeWidth="1.2" />
        <circle cx="331" cy={hingeY - 2} r="2.2" className="fill-background stroke-muted" strokeWidth="1.2" />
      </g>

      {/* Raised side flag, pivoting from the right wall. */}
      <g data-p="mailFlag">
        <path
          d={`M352 ${FLOOR - 91}V${FLOOR - 151}`}
          className="stroke-foreground"
          strokeWidth="4.5"
          fill="none"
        />
        <path
          d={`M352 ${FLOOR - 151}L372 ${FLOOR - 153}V${FLOOR - 136}L352 ${FLOOR - 133}Z`}
          className="fill-brand-action stroke-foreground"
          strokeWidth="2"
        />
        <circle cx="352" cy={FLOOR - 91} r="4.5" className="fill-background stroke-foreground" />
        <circle cx="352" cy={FLOOR - 91} r="1.6" className="fill-muted stroke-none" />
      </g>

      {/* A few small fasteners on the visible side panel. */}
      <g className="fill-muted stroke-foreground" strokeWidth="1">
        <circle cx="346" cy={bottom - 8} r="1.6" />
        <circle cx="354" cy={bottom - 16} r="1.6" />
        <circle cx="362" cy={bottom - 24} r="1.6" />
      </g>
    </g>
  );
}
