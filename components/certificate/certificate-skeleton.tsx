import { Skeleton } from "@/components/ui/skeleton";

/** The page's shape while the certificate loads. */
export function CertificateSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col gap-7">
      <span className="sr-only">{label}</span>
      <div className="flex flex-wrap items-end gap-2.5 sm:gap-3">
        <div className="flex flex-col gap-1.5 max-sm:w-full">
          <Skeleton className="h-[22px] w-32" />
          <Skeleton className="h-12 sm:w-[180px]" />
        </div>
        <span className="flex-auto max-sm:hidden" />
        <Skeleton className="h-12 max-sm:w-full sm:w-40" />
        <Skeleton className="h-12 max-sm:flex-1 sm:w-40" />
        <Skeleton className="h-12 max-sm:flex-1 sm:w-24" />
      </div>
      <div className="flex justify-center rounded-2xl bg-surface p-[clamp(12px,3vw,40px)] sm:rounded-3xl">
        <Skeleton className="aspect-[1123/794] w-full max-w-[960px] rounded-[6px] bg-border" />
      </div>
    </div>
  );
}
