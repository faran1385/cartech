"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { usePlayerStore } from "@/stores/player";
import { useCaptions } from "./use-captions";
import { useCaptionLang } from "./use-caption-lang";
import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";
import { selectCompact, selectVisible } from "./player-runtime";

const captionSizes = {
  compact: ["text-xs", "text-sm", "text-[17px]"],
  wide: ["text-base", "text-xl", "text-[26px]"],
};

/**
 * The subtitle line. The line changing (several times a minute) renders only
 * this, not the player.
 */
export function CaptionLine() {
  useRenderCount("Caption line");
  const { locale, langs } = usePlayerConfig();
  const { element } = usePlayerApi();
  const captionLang = useCaptionLang(langs, locale);
  const cue = useCaptions(element, captionLang);
  const captionSize = usePlayerStore((state) => state.captionSize);
  const small = useRuntime((state) => state.small);
  const compact = useRuntime(selectCompact);
  const visible = useRuntime(selectVisible);
  if (!cue) return null;

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 flex justify-center px-5 transition-[bottom]",
        visible ? "bottom-[82px]" : "bottom-3",
        !small && "md:px-16",
        !small && (visible ? "md:bottom-24" : "md:bottom-6"),
      )}
    >
      <span
        dir="auto"
        lang={captionLang ?? undefined}
        className={cn(
          "max-w-full rounded-sm bg-screen/75 px-2 py-0.5 text-center leading-[1.4] whitespace-pre-line text-on-screen",
          !small && "md:px-3 md:py-1",
          captionSizes[compact ? "compact" : "wide"][captionSize],
        )}
      >
        {cue}
      </span>
    </div>
  );
}
