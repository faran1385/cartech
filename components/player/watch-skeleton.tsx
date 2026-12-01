import { Skeleton } from "@/components/ui/skeleton";
import { PlayerPlaceholder } from "./player-placeholder";
import {
  lessonAreaClass,
  playerAreaClass,
  watchGridClass,
} from "./watch-layout";

export function WatchSkeleton({ label }: { label: string }) {
  return (
    <div className={watchGridClass}>
      <p role="status" className="sr-only">
        {label}
      </p>
      <div className={playerAreaClass}>
        <PlayerPlaceholder />
      </div>
      <div className={`${lessonAreaClass} flex flex-col gap-3 pt-5 md:pt-7`}>
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-9 w-full max-w-md" />
      </div>
      <div className="px-6 pt-8 [grid-area:aside] md:px-0 min-[68.75rem]:pt-0">
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  );
}
