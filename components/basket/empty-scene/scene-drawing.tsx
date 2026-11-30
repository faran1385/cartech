import type { Ref, SVGProps } from "react";
import { FLOOR } from "./rig";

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

function Arm({ name }: { name: "left" | "right" }) {
  return (
    <g data-p={`${name}ArmGroup`}>
      <Limb part={`${name}Arm`} width={8} color={shirtColor} />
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
    <g data-p={`${name}Eye`}>
      <circle
        data-p="eyeWhite"
        className="fill-background stroke-foreground"
        strokeWidth="1.6"
      />
      <circle data-p="pupil" className="fill-foreground" />
    </g>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} -8)`}>
      <circle r="8" className="fill-background stroke-foreground" />
      <path
        data-p="spokes"
        d="M-5.5 0H5.5M0-5.5V5.5"
        className="stroke-muted"
        strokeWidth="1.6"
      />
    </g>
  );
}

type Props = SVGProps<SVGSVGElement> & { ref?: Ref<SVGSVGElement> };

/** The parts of the scene. rig.ts gives the moving ones their shape. */
export function SceneDrawing(props: Props) {
  return (
    <svg
      viewBox="0 10 480 200"
      preserveAspectRatio="xMidYMid slice"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      <path d={`M0 ${FLOOR + 3}H480`} className="stroke-border" />
      <g className="fill-surface">
        <ellipse data-p="cartShadow" cy={FLOOR + 3} rx="52" ry="5" />
        <ellipse data-p="shadow" cy={FLOOR + 3} ry="5" />
      </g>

      {/* The far side and the inside of the cart. Origin: under its handle. */}
      <g data-p="cart" strokeWidth="2.4">
        <path
          d="M-3-72L-83-76L-73-40L-11-40Z"
          className="fill-surface stroke-muted"
        />
        <path d="M-3-72L3-80" className="stroke-muted" fill="none" />
        <g
          data-p="ghost"
          opacity="0"
          className="stroke-brand-action"
          fill="none"
        >
          <rect
            x="-17"
            y="-13"
            width="34"
            height="26"
            rx="6"
            strokeDasharray="4 5"
          />
          <path d="M-4-6V6L6 0Z" strokeDasharray="3 4" />
        </g>
      </g>

      <g>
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
          <path
            data-p="crown"
            d="M-20.5-10A23 23 0 0 1 20.5-10Q0-16-20.5-10Z"
            className="fill-brand-action stroke-foreground"
          />
          <path
            data-p="brim"
            className="stroke-foreground"
            strokeWidth="8"
            fill="none"
          />
          <path
            data-p="brim"
            className="stroke-brand-action"
            strokeWidth="4"
            fill="none"
          />
        </g>
        <Arm name="left" />
        <Arm name="right" />
      </g>

      {/* The near side of the cart, in front of a hand that reaches in. */}
      <g data-p="cart" fill="none" strokeWidth="2.4">
        <g className="stroke-muted" strokeWidth="1.6">
          <path d="M-22-66L-26-34M-38-67L-39-34M-54-68L-52-34M-70-69L-65-34M-9-55L-83-58M-12-45L-80-47" />
        </g>
        <path
          d="M-6-66L-86-70L-76-34L-14-34ZM-14-34L-18-14H-70L-74-8M-18-14V-8"
          className="stroke-foreground"
        />
        <path d="M-6-66L0-74" className="stroke-foreground" />
        <path
          d="M-1.5-72L2-76.5"
          className="stroke-brand-action"
          strokeWidth="6"
        />
        <Wheel x={-18} />
        <Wheel x={-74} />
      </g>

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
    </svg>
  );
}
