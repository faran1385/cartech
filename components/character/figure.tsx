import { FLOOR } from "./math";

/** A soft shade of the brand colour that still hides what is behind it. */
const shirtColor = "color-mix(in srgb, var(--brand) 18%, var(--background))";

/** A thick rounded line with an outline: an arm, a leg or the torso. */
function Limb({
  part,
  width,
  color = "var(--brand-action)",
  closed = false,
}: {
  part: string;
  width: number;
  color?: string;
  /** A shape rather than a line: its middle is painted too. */
  closed?: boolean;
}) {
  return (
    <>
      <path
        data-p={part}
        className="stroke-foreground"
        strokeWidth={width + 4}
        fill="none"
      />
      <path
        data-p={part}
        style={{ stroke: color, fill: closed ? color : "none" }}
        strokeWidth={width}
      />
    </>
  );
}

function Leg({ name }: { name: "left" | "right" }) {
  return (
    <g data-p={`${name}LegGroup`}>
      <Limb part={`${name}Leg`} width={11} />
      <path
        data-p={`${name}Shoe`}
        className="stroke-foreground"
        strokeWidth="12"
        fill="none"
      />
    </g>
  );
}

function Arm({
  name,
  layer,
}: {
  name: "left" | "right";
  layer: "Back" | "Front";
}) {
  return (
    <g data-p={`${name}Arm${layer}`}>
      <Limb part={`${name}Arm`} width={8} color={shirtColor} />
      {/* Bare forearm and rolled cuff, shown as a sleeve goes up. */}
      <Limb part={`${name}Skin`} width={7} color="var(--background)" />
      <path
        data-p={`${name}Cuff`}
        className="stroke-foreground"
        strokeWidth="14"
        strokeLinecap="butt"
        fill="none"
      />
      <path
        data-p={`${name}Cuff`}
        className="stroke-brand-action"
        strokeWidth="10"
        strokeLinecap="butt"
        fill="none"
      />
      <circle
        data-p={`${name}Thumb`}
        r="3"
        className="fill-background stroke-foreground"
        strokeWidth="2"
      />
      <ellipse
        data-p={`${name}Palm`}
        className="fill-background stroke-foreground"
        strokeWidth="2.2"
      />
    </g>
  );
}

function Eye({ name }: { name: "left" | "right" }) {
  return (
    <>
      <g data-p={`${name}Eye`}>
        <circle
          data-p="eyeWhite"
          className="fill-background stroke-foreground"
          strokeWidth="1.6"
        />
        <circle data-p="pupil" className="fill-foreground" />
      </g>
      <path
        data-p={`${name}Happy`}
        d="M-3.6 1Q0-3.6 3.6 1"
        display="none"
        className="stroke-foreground"
        fill="none"
      />
    </>
  );
}

/** The shadow under his feet. */
export function Shadow() {
  return <ellipse data-p="shadow" cy={FLOOR + 3} ry="5" />;
}

/** The character. The rig gives every part its shape. */
export function Figure() {
  return (
    <g>
      <Arm name="left" layer="Back" />
      <Arm name="right" layer="Back" />
      <Leg name="left" />
      <Leg name="right" />
      <g data-p="torso">
        <Limb part="shirt" width={18} color={shirtColor} closed />
        <path
          data-p="pants"
          className="fill-brand-action stroke-brand-action"
          strokeWidth="18"
        />
        <path
          data-p="leftStrap"
          className="stroke-brand-action"
          strokeWidth="4"
        />
        <path
          data-p="rightStrap"
          className="stroke-brand-action"
          strokeWidth="4"
        />
      </g>
      <g data-p="head" strokeWidth="2.2">
        <g className="fill-background stroke-foreground">
          <circle data-p="leftEar" r="4" />
          <circle data-p="rightEar" r="4" />
          <circle data-p="skull" r="21" />
        </g>
        <Eye name="left" />
        <Eye name="right" />
        <path data-p="leftBrow" className="stroke-foreground" fill="none" />
        <path data-p="rightBrow" className="stroke-foreground" fill="none" />
        <path data-p="mouth" className="fill-foreground stroke-foreground" />
        <circle
          data-p="nose"
          r="3.2"
          className="fill-background stroke-foreground"
        />
        <g data-p="cap">
          <path
            d="M-20.5-10A23 23 0 0 1 20.5-10Q0-16-20.5-10Z"
            className="fill-brand-action stroke-foreground"
          />
          {/* Filled, so side on the brim is one solid shape with no slit. */}
          <path
            data-p="brim"
            className="fill-foreground stroke-foreground"
            strokeWidth="8"
          />
          <path
            data-p="brim"
            className="fill-brand-action stroke-brand-action"
            strokeWidth="4"
          />
        </g>
      </g>
      <Arm name="left" layer="Front" />
      <Arm name="right" layer="Front" />
    </g>
  );
}

/** The surprise lines and the question mark around his head. */
export function Effects() {
  return (
    <>
      <g
        data-p="shock"
        opacity="0"
        className="stroke-brand-action"
        strokeWidth="3.5"
      >
        <path d="M-27-20L-37-28M-13-33L-18-45M27-20L37-28M13-33L18-45" />
      </g>
      <g
        data-p="question"
        opacity="0"
        className="stroke-brand-action"
        strokeWidth="4.5"
        fill="none"
      >
        {/* Mirrored in Farsi, where the question mark faces the other way. */}
        <path
          d="M-6-7C-6-16 7-16 7-7C7-1 0-1 0 5M0 13V13.1"
          className="rtl:[transform:scaleX(-1)]"
        />
      </g>
    </>
  );
}
