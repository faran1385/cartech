import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** A pulsing placeholder block. Size it with classes. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-md bg-surface motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}
