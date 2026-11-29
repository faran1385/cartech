import { Skeleton } from "@/components/ui/skeleton";
import { basketGridClass } from "./basket-grid";

/** The list and summary while the basket is read and priced. */
export function BasketSkeleton({
  label,
  rows = 2,
}: {
  label: string;
  rows?: number;
}) {
  return (
    <div role="status" className={basketGridClass}>
      <span className="sr-only">{label}</span>
      <div className="overflow-hidden rounded-[20px] border border-border">
        {Array.from({ length: rows }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-t border-border p-4 first:border-t-0 md:gap-5 md:px-6 md:py-5"
          >
            <Skeleton className="size-16 flex-none md:h-[84px] md:w-28" />
            <div className="flex flex-1 flex-col gap-2.5">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-[330px] rounded-3xl md:h-[430px]" />
    </div>
  );
}
