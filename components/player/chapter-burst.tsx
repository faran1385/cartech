import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { createBurst } from "@/lib/player/burst";
import { cn } from "@/lib/cn";

export type BurstHandle = {
  /** Sends the particles up from this point of the page, in client pixels. */
  emit: (point: { x: number; y: number }) => void;
};

/**
 * The canvas the particles of lib/player/burst.ts are drawn on. It sits over
 * the timeline and takes no presses.
 */
export function ChapterBurst({
  ref,
  className,
}: {
  ref?: Ref<BurstHandle>;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const burst = useRef<ReturnType<typeof createBurst> | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const current = createBurst(canvas.current);
    burst.current = current;
    return () => {
      current.stop();
      burst.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({
    emit: (point) => burst.current?.emit(point),
  }));

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={cn(
        "pointer-events-none absolute text-screen-accent",
        className,
      )}
    />
  );
}
