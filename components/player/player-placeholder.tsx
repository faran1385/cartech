import { Disc3 } from "lucide-react";
import Image from "next/image";
import { playerFrameClass } from "./player-frame";

/** Holds the player's exact space while it loads, with its picture if known. */
export function PlayerPlaceholder({ poster }: { poster?: string }) {
  return (
    <div aria-hidden className={playerFrameClass}>
      {poster ? (
        <Image
          src={poster}
          alt=""
          fill
          // The video asks for the same address, so it is downloaded once.
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="object-contain"
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <Disc3
            className="size-[38%] animate-pulse text-screen-accent opacity-40 motion-reduce:animate-none"
            strokeWidth={0.6}
          />
        </div>
      )}
    </div>
  );
}
