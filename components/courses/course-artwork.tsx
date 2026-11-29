import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { CourseArtworkName } from "@/types/course";

const drawings: Record<CourseArtworkName, ReactNode> = {
  engine: (
    <>
      <path d="M20 86A44 44 0 1 1 100 86" />
      <path d="M60 64L82 44" />
      <circle cx="60" cy="64" r="5" fill="currentColor" />
      <path d="M24 62H30M60 20V26M96 62H90" />
    </>
  ),
  brakes: (
    <>
      <circle cx="60" cy="60" r="46" />
      <circle cx="60" cy="60" r="15" />
      {[
        [92, 60],
        [76, 88],
        [44, 88],
        [28, 60],
        [44, 32],
        [76, 32],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />
      ))}
    </>
  ),
  codes: (
    <>
      <rect x="32" y="10" width="56" height="100" rx="12" />
      <rect x="42" y="22" width="36" height="30" rx="5" />
      <path d="M48 33h14M48 42h22" />
      <circle cx="48" cy="72" r="4" />
      <circle cx="72" cy="72" r="4" />
      <circle cx="60" cy="90" r="4" />
    </>
  ),
  oil: (
    <>
      <path d="M60 14C60 14 28 50 28 74a32 32 0 0 0 64 0C92 50 60 14 60 14Z" />
      <path d="M44 76a16 16 0 0 0 16 16" />
    </>
  ),
  tires: (
    <>
      <circle cx="60" cy="60" r="46" />
      <circle cx="60" cy="60" r="30" />
      <circle cx="60" cy="60" r="8" />
      <path d="M60 52V30M67.6 57.5 88.5 50.7M64.7 66.5 77.6 84.3M55.3 66.5 42.4 84.3M52.4 57.5 31.5 50.7" />
    </>
  ),
  cooling: (
    <>
      <path d="M50 24a10 10 0 0 1 20 0v44.5a18 18 0 1 1-20 0Z" />
      <path d="M60 40v38" />
      <circle cx="60" cy="84" r="7" fill="currentColor" />
      <path d="M80 30h10M80 44h10M80 58h10" />
    </>
  ),
  gearbox: (
    <>
      <circle cx="60" cy="60" r="26" />
      <circle cx="60" cy="60" r="10" />
      <rect x="54" y="18" width="12" height="16" rx="2" />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(45 60 60)"
      />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(90 60 60)"
      />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(135 60 60)"
      />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(180 60 60)"
      />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(225 60 60)"
      />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(270 60 60)"
      />
      <rect
        x="54"
        y="18"
        width="12"
        height="16"
        rx="2"
        transform="rotate(315 60 60)"
      />
    </>
  ),
  sensors: (
    <>
      <rect x="36" y="36" width="48" height="48" rx="8" />
      <rect x="50" y="50" width="20" height="20" rx="3" />
      <path d="M48 36V24M60 36V24M72 36V24M48 84v12M60 84v12M72 84v12M36 48H24M36 60H24M36 72H24M84 48h12M84 60h12M84 72h12" />
    </>
  ),
  climate: (
    <>
      <path d="M60 16V104M22 38l76 44M22 82l76-44" />
      <path d="m50 26 10 10 10-10M50 94l10-10 10 10" />
      <circle cx="60" cy="60" r="6" />
    </>
  ),
  battery: (
    <>
      <rect x="12" y="34" width="96" height="56" rx="8" />
      <rect x="28" y="22" width="16" height="12" rx="2" />
      <rect x="76" y="22" width="16" height="12" rx="2" />
      <path d="M26 56H38M32 50V62" />
      <path d="M82 56H94" />
      <path d="M62 52L54 70H66L58 84L74 62H62Z" />
    </>
  ),
};

type Props = {
  name: CourseArtworkName;
  /** Overrides the shape, such as a small thumbnail. */
  className?: string;
};

/** Line illustration of a course: the top of its card, or a thumbnail. */
export function CourseArtwork({ name, className }: Props) {
  return (
    // 16:9 at every width, the shape a real cover photo will use (e.g. 1280x720).
    <div
      className={cn(
        "relative aspect-video w-full flex-none bg-surface text-brand-action",
        className,
      )}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 m-auto h-[68%] w-full"
        aria-hidden
      >
        {/* The battery was drawn on a shorter canvas; centre it. */}
        <g transform={name === "battery" ? "translate(0 10)" : undefined}>
          {drawings[name]}
        </g>
      </svg>
    </div>
  );
}
