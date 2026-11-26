import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Shows the top part of a phone; the rest is cut off by the card's bottom edge. */
export function ScreenWindow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "phone-crop flex h-80 justify-center overflow-hidden md:h-[400px]",
        className,
      )}
    >
      {children}
    </div>
  );
}
