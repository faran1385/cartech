"use client";

import { Button } from "@/components/ui/button";
import type { CourseContent } from "@/lib/i18n/server";
import { SuggestionScene } from "./empty-scene/suggestion-scene";

type Props = {
  text: CourseContent["comments"];
  /** Called when they choose to write the first comment. */
  onWrite: () => void;
};

/** No comments yet: his scene, what it means, and one button to start. */
export function CommentsEmpty({ text, onWrite }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-4 py-2 text-center">
      <SuggestionScene />
      <p className="text-[17px] leading-[1.6] text-balance text-muted rtl:leading-[1.85]">
        {text.empty}
      </p>
      <Button
        onClick={onWrite}
        className="h-12 font-medium md:h-11 md:font-bold"
      >
        {text.write}
      </Button>
    </div>
  );
}
