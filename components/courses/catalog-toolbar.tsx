"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { CoursesContent } from "@/lib/i18n/server";
import { CategoryChips, type CategoryValue } from "./category-chips";
import { FilterPanel } from "./filter-panel";
import { SortSelect } from "./sort-select";

type Props = {
  title: string;
  description: string;
  /** Rendered on the server, next to the controls. */
  count: ReactNode;
  applyLabel: string;
  text: Pick<CoursesContent, "sort" | "categories" | "filters">;
};

const controlClass =
  "relative flex h-11 items-center justify-center gap-2 rounded-md border border-border bg-background px-3 text-[15px] font-medium transition-colors hover:border-brand md:px-4";

/**
 * Title, sort, filters and categories above the course list.
 * UI phase: the choices are held here and do not change the results yet.
 */
export function CatalogToolbar({
  title,
  description,
  count,
  applyLabel,
  text,
}: Props) {
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState<CategoryValue>("all");

  return (
    <div className="flex flex-col">
      {/* Phones: title and count, text, controls. Desktop: text beside controls. */}
      <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-4 md:grid-cols-[1fr_auto_auto] md:gap-x-5 md:gap-y-2">
        <h1 className="text-[32px] leading-[1.1] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[clamp(36px,4vw,48px)] md:rtl:leading-[1.4]">
          {title}
        </h1>
        <p className="tabular text-[14px] text-muted md:row-span-2 md:self-center md:text-[15px]">
          {count}
        </p>
        <p className="col-span-2 max-w-[560px] text-[15px] leading-[1.55] text-muted rtl:leading-[1.85] md:col-span-1 md:col-start-1 md:row-start-2 md:text-[18px]">
          {description}
        </p>
        <div className="col-span-2 flex gap-2 md:col-span-1 md:col-start-3 md:row-span-2 md:row-start-1 md:gap-3 md:self-center">
          <SortSelect
            label={text.sort.label}
            options={text.sort.options}
            className={cn(
              controlClass,
              "flex-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand md:flex-none",
            )}
          />
          <button
            ref={toggle}
            type="button"
            aria-expanded={filtersOpen}
            aria-controls={panelId}
            onClick={() => setFiltersOpen((open) => !open)}
            className={cn(
              controlClass,
              "flex-1 cursor-pointer md:flex-none",
              filtersOpen && "border-brand bg-brand-tint",
            )}
          >
            <SlidersHorizontal
              className="size-[18px]"
              strokeWidth={1.75}
              aria-hidden
            />
            {text.filters.toggle}
          </button>
        </div>
      </div>

      <div className="pt-4 md:pt-6">
        <CategoryChips
          labels={text.categories}
          value={category}
          onChange={setCategory}
        />
      </div>

      {/* Opens like the accordion; hidden when closed, so it cannot be tabbed to. */}
      <div
        id={panelId}
        className={cn(
          "grid transition-[grid-template-rows,visibility,opacity] duration-300 ease-out",
          filtersOpen
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-4 md:pt-6">
            <FilterPanel
              labels={text.filters}
              applyLabel={applyLabel}
              onApply={() => {
                setFiltersOpen(false);
                toggle.current?.focus();
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
