"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  title: string;
  meta: string;
  defaultOpen: boolean;
  children: ReactNode;
};

/**
 * One section of the curriculum. Opens and closes like the question list: a
 * 0fr to 1fr grid row, so nothing has to be measured.
 */
export function CurriculumSectionPanel({
  title,
  meta,
  defaultOpen,
  children,
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-border first:border-t-0">
      <h3>
        <button
          type="button"
          id={`${id}-title`}
          aria-expanded={open}
          aria-controls={`${id}-items`}
          onClick={() => setOpen(!open)}
          // Inside the rounded box, so the focus ring is drawn inwards.
          className="flex min-h-16 w-full cursor-pointer items-center gap-4 bg-surface px-4 py-2 text-start focus-visible:-outline-offset-2 md:px-5"
        >
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-base leading-[1.25] font-bold rtl:leading-[1.6] md:text-[17px]">
              {title}
            </span>
            <span className="tabular text-[13px] leading-[1.35] font-normal text-muted rtl:leading-[1.7] md:text-[14px]">
              {meta}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "ms-auto size-5 flex-none text-muted transition-transform duration-300 ease-out",
              open && "rotate-180",
            )}
            strokeWidth={1.75}
            aria-hidden
          />
        </button>
      </h3>
      <div
        id={`${id}-items`}
        role="region"
        aria-labelledby={`${id}-title`}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-300 ease-out",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
