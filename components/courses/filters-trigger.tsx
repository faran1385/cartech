"use client";

import { SlidersHorizontal } from "lucide-react";
import { useCallback, useId, useState } from "react";
import { RenderProbe } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import type { CoursesContent } from "@/lib/i18n/server";
import { controlClass } from "./control-class";
import { FilterDrawer } from "./filter-drawer";

type Props = {
  text: CoursesContent["filters"];
  applyLabel: string;
};

/** The button and its drawer. The open state lives here and nowhere above. */
export function FiltersTrigger({ text, applyLabel }: Props) {
  const drawerId = useId();
  const [open, setOpen] = useState(false);
  // Stable, so the memoized drawer content is not re-rendered by it.
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <RenderProbe name="Filters button + drawer" />
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
        className={cn(controlClass, "flex-1 md:w-auto md:flex-none")}
      >
        <SlidersHorizontal
          className="size-[18px]"
          strokeWidth={1.75}
          aria-hidden
        />
        {text.toggle}
      </button>
      {/* A closed <dialog> is display: none, so it adds no gap to the row. */}
      <FilterDrawer
        id={drawerId}
        open={open}
        onClose={close}
        labels={text}
        applyLabel={applyLabel}
      />
    </>
  );
}
