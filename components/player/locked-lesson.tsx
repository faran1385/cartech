import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WatchContent } from "@/lib/i18n/server";
import { playerFrameClass } from "./player-frame";

type Props = { courseHref: string; text: WatchContent["lesson"] };

/** In the player's place, for someone who has not bought the course. */
export function LockedLesson({ courseHref, text }: Props) {
  return (
    <div className={playerFrameClass}>
      <div className="flex size-full flex-col items-center justify-center gap-2 px-6 text-center md:gap-3">
        <Lock
          className="size-8 text-screen-accent md:size-11"
          strokeWidth={1.5}
          aria-hidden
        />
        <h2 className="text-lg font-bold md:text-2xl">{text.lockedTitle}</h2>
        <p className="text-[14px] text-on-screen/75 md:text-base">
          {text.lockedBody}
        </p>
        <Button
          href={courseHref}
          className="mt-1 focus-visible:outline-screen-accent md:mt-2 md:h-12 md:font-bold"
        >
          {text.lockedAction}
        </Button>
      </div>
    </div>
  );
}
