import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Page width from the design: 1240px max, 24px side padding on mobile, 32px on desktop. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1240px] px-6 md:px-8", className)}
      {...props}
    />
  );
}
