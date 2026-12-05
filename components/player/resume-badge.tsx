"use client";

import { History } from "lucide-react";
import { formatClock } from "@/lib/format";
import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";

/** "Resumed at 12:30", until playback starts or the viewer moves. */
export function ResumeBadge() {
  const { locale, text } = usePlayerConfig();
  const { start } = usePlayerApi();
  const show = useRuntime(
    (state) =>
      !state.small &&
      !state.started &&
      start > 0 &&
      state.time === start &&
      !state.failed,
  );
  if (!show) return null;

  return (
    <span className="tabular pointer-events-none absolute start-3 top-2.5 flex h-[26px] items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold text-brand-action md:start-5 md:top-5 md:h-7">
      <History className="size-3.5" strokeWidth={2} aria-hidden />
      {text.resumed.replace("{time}", formatClock(locale, start))}
    </span>
  );
}
