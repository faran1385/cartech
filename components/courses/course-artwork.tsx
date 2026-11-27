import type { ReactNode } from "react";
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

/** Line illustration at the top of a course card. */
export function CourseArtwork({ name }: { name: CourseArtworkName }) {
  return (
    // 16:9 at every width, the shape a real cover photo will use (e.g. 1280x720).
    <div className="relative aspect-video w-full flex-none bg-surface text-brand-action">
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
