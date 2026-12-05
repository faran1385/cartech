"use client";

import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";

/** Covers the picture when the video could not load. */
export function ErrorOverlay() {
  const { text } = usePlayerConfig();
  const { retry } = usePlayerApi();
  const failed = useRuntime((state) => state.failed);
  if (!failed) return null;

  return (
    <div
      role="alert"
      className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-screen px-6 pb-16 text-center"
    >
      <p>{text.error}</p>
      <button
        type="button"
        onClick={retry}
        className="h-11 cursor-pointer rounded-lg border border-on-screen/30 px-5 font-medium hover:bg-on-screen/10 focus-visible:outline-screen-accent"
      >
        {text.retry}
      </button>
    </div>
  );
}
