import type { ComponentProps } from "react";
import { SectionTitle } from "@/components/ui/section-title";
import { cn } from "@/lib/cn";

/** Section heading of the course page: smaller on desktop than the landing's. */
export function CourseHeading({ className, ...props }: ComponentProps<"h2">) {
  return (
    <SectionTitle
      className={cn(
        "md:text-[36px] md:leading-[1.1] md:ltr:tracking-[-0.03em] md:rtl:text-[32px] md:rtl:leading-[1.4]",
        className,
      )}
      {...props}
    />
  );
}
