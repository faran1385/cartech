"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { usePlayerConfig, useRuntime } from "../player-context";
import { chapterAt } from "../timeline";

/** The title of the chapter being played. Renders when the chapter changes. */
export function ChapterLabel({ compact }: { compact: boolean }) {
  useRenderCount("Chapter label");
  const { video } = usePlayerConfig();
  const title = useRuntime(
    (state) => chapterAt(video.chapters, state.time)?.title ?? "",
  );

  return (
    <span
      dir="auto"
      className={cn(
        "min-w-0 flex-1 truncate text-left text-[13px] text-on-screen/85",
        compact ? "ml-2.5" : "text-[14px]",
      )}
    >
      {title}
    </span>
  );
}
