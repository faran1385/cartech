"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

type Props = { items: { question: string; answer: string }[] };

/**
 * Question list. Each one opens on its own; the first starts open. The height is
 * animated with a 0fr to 1fr grid row, so nothing has to be measured.
 */
export function Accordion({ items }: Props) {
  const id = useId();
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    <div className="flex flex-col border-b border-border">
      {items.map((item, index) => {
        const expanded = open.has(index);
        const buttonId = `${id}-question-${index}`;
        const panelId = `${id}-answer-${index}`;
        return (
          <div key={item.question} className="border-t border-border">
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 py-2 text-start text-[16px] font-bold md:min-h-16 md:text-[18px] md:ltr:tracking-[-0.01em]"
              >
                {item.question}
                <ChevronDown
                  className={cn(
                    "size-5 flex-none text-muted transition-transform duration-300 ease-out",
                    expanded && "rotate-180",
                  )}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </button>
            </h3>
            {/* Hidden once closed, so screen readers skip the answer too. */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn(
                "grid transition-[grid-template-rows,visibility,opacity] duration-300 ease-out",
                expanded
                  ? "visible grid-rows-[1fr] opacity-100"
                  : "invisible grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="mb-5 max-w-[600px] text-[15px] leading-[1.6] text-muted md:mb-6 md:text-[16px] rtl:leading-[1.85]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
