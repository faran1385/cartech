import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Page section heading. 24px on mobile, fluid on desktop. Farsi drops the
 * negative tracking and gets taller lines and a slightly smaller desktop size.
 */
export function SectionTitle({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "text-2xl leading-[1.15] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.4]",
        "md:text-[clamp(34px,4vw,56px)] md:leading-[1.03] md:ltr:tracking-[-0.035em]",
        "md:rtl:text-[clamp(28px,3.4vw,46px)] md:rtl:leading-[1.35]",
        className,
      )}
      {...props}
    />
  );
}
