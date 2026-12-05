"use client";

import { Captions } from "lucide-react";
import { useRenderCount } from "@/components/dev/render-meter";
import { controlClass } from "../button-class";
import { usePlayerApi, usePlayerConfig } from "../player-context";
import { useCaptionLang } from "../use-caption-lang";
import { iconProps } from "./icon-props";

export function CaptionsButton() {
  useRenderCount("Captions button");
  const { locale, text, langs } = usePlayerConfig();
  const { toggleCaptions } = usePlayerApi();
  const on = useCaptionLang(langs, locale) !== null;

  return (
    <button
      type="button"
      aria-label={text.subtitles}
      aria-pressed={on}
      onClick={toggleCaptions}
      className={controlClass}
    >
      <Captions {...iconProps} />
    </button>
  );
}
