import { Skeleton } from "@/components/ui/skeleton";

export function CommentsSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col gap-6 md:gap-7">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-start gap-3 md:gap-4">
          <Skeleton className="size-8 rounded-full md:size-10" />
          <div className="flex flex-1 flex-col gap-2.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-full max-w-[560px]" />
            <Skeleton className="h-4 w-2/3 max-w-[360px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
