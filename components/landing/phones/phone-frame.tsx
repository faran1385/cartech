import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = { children: ReactNode; className?: string };

/** The phone shell every app screen sits in: 290 x 580 at full size. */
export function PhoneFrame({ children, className }: Props) {
  return (
    <div
      className={cn(
        "flex h-[580px] w-[290px] max-w-full flex-none flex-col gap-3 overflow-hidden rounded-[44px] border border-border bg-background px-4 pt-5 leading-[normal] shadow-phone",
        className,
      )}
    >
      {children}
    </div>
  );
}
