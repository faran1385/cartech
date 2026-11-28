import { Skeleton } from "@/components/ui/skeleton";
import { CATALOG_PAGE_SIZE } from "@/lib/data/catalog";
import { catalogGridClass } from "./catalog-grid";

/** Card-shaped placeholders while the list loads. */
export function CatalogSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div className={catalogGridClass}>
        {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-[20px] border border-border md:rounded-3xl"
          >
            <Skeleton className="aspect-video rounded-none" />
            <div className="flex flex-col gap-3.5 p-5 md:gap-4 min-[1140px]:p-6">
              <Skeleton className="h-6 w-3/5" />
              <Skeleton className="h-11" />
              <Skeleton className="h-5 w-4/5" />
              <div className="border-t border-border pt-3.5 md:pt-4">
                <Skeleton className="h-7 w-1/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
