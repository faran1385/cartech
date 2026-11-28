import { JACK_X, jack } from "../geometry";

/** The impact wrench, with the middle of its socket at the origin. */
export function Wrench() {
  return (
    <g data-lesson="wrench" className="invisible opacity-0">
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
        <g data-lesson="socket">
          <circle r="6.2" strokeWidth="2.8" className="stroke-on-screen" />
          <path
            d="M0-7.4V-4.6M6.4 3.7L4 2.3M-6.4 3.7L-4 2.3"
            strokeWidth="1.6"
            className="stroke-screen-2"
          />
        </g>
        {/* Speed marks. */}
        <circle
          data-lesson="whirl"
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

/** A ratchet, with the middle of its head at the origin. The handle swings. */
export function Ratchet() {
  return (
    <g data-lesson="ratchet" className="invisible opacity-0">
      <g data-lesson="lever">
        <path d="M4-3L40-4V4L4 3Z" className="fill-screen-6" />
        <rect
          x="32"
          y="-5.5"
          width="30"
          height="11"
          rx="5.5"
          className="fill-screen-4"
        />
        <rect
          x="39"
          y="-5.5"
          width="5"
          height="11"
          className="fill-screen-accent"
        />
      </g>
      <circle r="7" strokeWidth="2.6" className="stroke-on-screen" />
      <circle r="2.4" className="fill-screen-5" />
    </g>
  );
}

/** A scissor jack, drawn lowered. */
export function Jack() {
  const low = jack(0);

  return (
    <g data-lesson="jack" className="invisible opacity-0">
      <rect
        x={JACK_X - 20}
        y="130"
        width="40"
        height="4"
        rx="1.5"
        className="fill-screen-5"
      />
      <path
        data-lesson="jack-arms"
        d={low.arms}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-screen-5"
      />
      <g data-lesson="jack-saddle">
        <rect
          x={JACK_X - 13}
          y={low.saddle}
          width="26"
          height="4.5"
          rx="1.5"
          className="fill-screen-accent"
        />
      </g>
      {/* The crank handle, at the right knee. */}
      <g data-lesson="jack-crank">
        <g transform={`translate(${low.right + 6} ${low.knee})`}>
          <g data-lesson="jack-handle">
            <path
              d="M0 0H30"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="stroke-screen-6"
            />
            <path
              d="M24 0H33"
              strokeWidth="6"
              strokeLinecap="round"
              className="stroke-screen-accent"
            />
          </g>
          <circle r="3.2" className="fill-screen-6" />
        </g>
      </g>
    </g>
  );
}
