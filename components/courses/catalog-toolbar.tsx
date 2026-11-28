"use client";

import { ArrowUpDown, SlidersHorizontal } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Dropdown } from "@/components/ui/dropdown";
import { cn } from "@/lib/cn";
import type { CoursesContent } from "@/lib/i18n/server";
import { CategoryChips, type CategoryValue } from "./category-chips";
import { FilterDrawer } from "./filter-drawer";

type Props = {
  title: string;
  description: string;
  /** Rendered on the server, next to the controls. */
  count: ReactNode;
  applyLabel: string;
  text: Pick<CoursesContent, "sort" | "categories" | "filters">;
};

type SortValue = keyof CoursesContent["sort"]["options"];

// Filled instead of outlined; keyboard focus uses the tint, like the open state.
const controlClass =
  "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-surface px-3 text-[15px] font-medium transition-colors hover:bg-border focus-visible:bg-brand-tint focus-visible:text-brand-action focus-visible:outline-none aria-expanded:bg-brand-tint aria-expanded:text-brand-action md:px-4";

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
  const drawerId = useId();
  const sortOptions = (Object.keys(text.sort.options) as SortValue[]).map(
    (value) => ({ value, label: text.sort.options[value] }),
  );
  const [sort, setSort] = useState<SortValue>("popular");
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
          <Dropdown
            label={text.sort.label}
            options={sortOptions}
            value={sort}
            onChange={setSort}
            className="flex-1 md:flex-none"
            triggerClassName={controlClass}
            // Phones: from the button's start. Desktop: ends under the button.
            menuClassName="md:start-auto md:end-0"
          >
            <ArrowUpDown
              className="size-[18px]"
              strokeWidth={1.75}
              aria-hidden
            />
            <span>
              {text.sort.label}
              {/* Phones only have room for the label. */}
              <span className="hidden md:inline">
                : {text.sort.options[sort]}
              </span>
            </span>
          </Dropdown>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={filtersOpen}
            aria-controls={drawerId}
            onClick={() => setFiltersOpen(true)}
            className={cn(controlClass, "flex-1 md:w-auto md:flex-none")}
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

      <FilterDrawer
        id={drawerId}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        labels={text.filters}
        applyLabel={applyLabel}
      />
    </div>
  );
}
