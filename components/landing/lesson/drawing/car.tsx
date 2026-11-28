import { FLOOR, REST } from "../geometry";

/* The car is side on, facing left, drawn as it sits when jacked up. */

const shell =
  "M56 92Q44 92 44 76L46 40L50 22Q52 14 62 12L190-14L262-88Q272-97 300-98L390-96Q420-94 470-40L540-24Q554-21 556 0V76Q556 92 546 92H532C532 36 500 5 460 5S388 36 388 92H232C232 36 200 5 160 5S88 36 88 92Z";

const arch = (x: number) =>
  `M${x - 72} 92C${x - 72} 36 ${x - 40} 5 ${x} 5S${x + 72} 36 ${x + 72} 92`;

export function Floor() {
  return (
    <>
      {/* Reaches far past the canvas, so camera moves never show an edge. */}
      <rect
        x="-400"
        y={FLOOR}
        width="1300"
        height="240"
        className="fill-screen-1"
      />
      <path
        d={`M-400 ${FLOOR}H900`}
        strokeWidth="1"
        className="stroke-screen-3"
      />
    </>
  );
}

/**
 * A part of the car that moves with the body: the outer group dips under
 * braking, the inner one rises on the jack.
 */
export function Sprung({ children }: { children: React.ReactNode }) {
  return (
    <g data-lesson="dive">
      <g data-lesson="body" transform={`translate(0 ${REST.body})`}>
        {children}
      </g>
    </g>
  );
}

/** Behind the front hub: inside the wheel wells, and the strut and spring. */
export function Wells() {
  return (
    <Sprung>
      <path d={`${arch(160)}Z`} className="fill-screen-1" />
      <path d={`${arch(460)}Z`} className="fill-screen-1" />
      <rect x="154" y="19" width="12" height="23" className="fill-screen-3" />
      <path
        d="M147 22L173 25.5L147 29L173 32.5L147 36L173 39.5"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-screen-4"
      />
    </Sprung>
  );
}

export function Body() {
  return (
    <Sprung>
      <path d={shell} className="fill-screen-2" />
      {/* Roof line and bonnet catch the light. */}
      <path
        d="M50 22Q52 14 62 12L190-14L262-88Q272-97 300-98L390-96Q420-94 470-40L540-24"
        strokeWidth="2"
        strokeLinejoin="round"
        className="stroke-screen-4"
      />
      {/* Windows, with a streak of reflection. */}
      <path
        d="M205-20L266-81Q274-88 290-88H318V-24ZM328-88L389-86Q413-83 449-36V-30L328-25Z"
        className="fill-screen"
      />
      <path
        d="M240-28L286-78M356-33L398-72"
        strokeWidth="5"
        strokeLinecap="round"
        className="stroke-screen-1"
      />
      {/* Doors, handles and the side lines. */}
      <path
        d="M196-14V76M323-24V76M452-30L446 4"
        strokeWidth="1"
        className="stroke-screen-3"
      />
      <path
        d="M292-8H308M416-10H432"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="stroke-screen-4"
      />
      <path
        d="M47 76H86M236 76H384M536 76H556"
        strokeWidth="1.5"
        className="stroke-screen-3"
      />
      <path
        d="M197-17L190-29Q189-33 194-33H205Q209-32 208-27L206-20Z"
        className="fill-screen-3"
      />
      {/* Lights. */}
      <path d="M47 37L72 33Q74 44 63 47L45 49Z" className="fill-screen-4" />
      <path
        data-lesson="lamp"
        d="M47 37L72 33Q74 44 63 47L45 49Z"
        className="invisible fill-on-screen opacity-0"
      />
      <rect
        x="543"
        y="-10"
        width="13"
        height="20"
        rx="3"
        className="fill-screen-4"
      />
      <path d={arch(160)} strokeWidth="3" className="stroke-screen-4" />
      <path d={arch(460)} strokeWidth="3" className="stroke-screen-4" />
    </Sprung>
  );
}

/** The lower arm, which droops with the front suspension. */
export function Arm() {
  return (
    <g data-lesson="ride" transform={`translate(0 ${REST.ride})`}>
      <path
        d="M158 84L118 90"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-screen-3"
      />
    </g>
  );
}
