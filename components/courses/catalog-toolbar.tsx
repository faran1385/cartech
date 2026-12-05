import type { ReactNode } from "react";
import { RenderMeter, RenderProbe } from "@/components/dev/render-meter";
import type { CoursesContent } from "@/lib/i18n/server";
import { CategoryFilter } from "./category-filter";
import { FiltersTrigger } from "./filters-trigger";
import { SortControl } from "./sort-control";

type Props = {
  title: string;
  description: string;
  /** Rendered on the server, next to the controls. */
  count: ReactNode;
  applyLabel: string;
  text: Pick<CoursesContent, "sort" | "categories" | "filters">;
};

/**
 * Title, sort, filters and categories above the course list.
 *
 * A server component with no state of its own: each control below owns its
 * own choice, so changing one never re-renders the others.
 * UI phase: the choices do not change the results yet.
 */
export function CatalogToolbar({
  title,
  description,
  count,
  applyLabel,
  text,
}: Props) {
  return (
    <div className="flex flex-col">
      {/* Dev only. Delete these two lines when you are done measuring. */}
      <RenderMeter />
      <RenderProbe name="Toolbar shell" />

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
          <SortControl text={text.sort} />
          <FiltersTrigger text={text.filters} applyLabel={applyLabel} />
        </div>
      </div>

      <CategoryFilter labels={text.categories} />
    </div>
  );
}
