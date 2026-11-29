"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { fieldBoxClass, fieldIdleClass, fieldLabelClass } from "./field";

type Props = Omit<ComponentProps<"textarea">, "id"> & { label: string };

/** Labelled multi-line field with the same look as TextField. */
export function TextArea({ label, className, ...props }: Props) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <textarea
        id={id}
        className={cn(
          fieldBoxClass,
          fieldIdleClass,
          "h-24 w-full resize-y px-4 py-3 text-base leading-normal text-foreground outline-none placeholder:text-muted focus-visible:outline-none",
          className,
        )}
        {...props}
      />
    </div>
  );
}
