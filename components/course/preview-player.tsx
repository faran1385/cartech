"use client";

import { Play } from "lucide-react";
import { useState } from "react";

type Props = {
  videoUrl: string | null;
  labels: { play: string; unavailable: string };
};

/**
 * The play button over a course cover. The video element is only created once
 * it is asked for. Video hosting is not chosen yet, so the mock has no video.
 */
export function PreviewPlayer({ videoUrl, labels }: Props) {
  const [asked, setAsked] = useState(false);

  if (asked && videoUrl) {
    return (
      <video
        src={videoUrl}
        controls
        autoPlay
        playsInline
        aria-label={labels.play}
        className="absolute inset-0 size-full bg-screen"
      />
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={labels.play}
        onClick={() => setAsked(true)}
        className="absolute start-1/2 top-[44%] flex size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-brand-action text-on-brand transition hover:brightness-[1.07] rtl:translate-x-1/2 md:size-20"
      >
        <Play
          className="size-[22px] fill-current md:size-[30px]"
          strokeWidth={0}
          aria-hidden
        />
      </button>
      <p
        role="status"
        className="pointer-events-none absolute inset-x-0 top-3 flex justify-center ps-24"
      >
        {asked && (
          <span className="me-3.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium md:me-5">
            {labels.unavailable}
          </span>
        )}
      </p>
    </>
  );
}
