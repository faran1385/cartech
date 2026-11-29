import { catalogGridClass } from "@/components/courses/catalog-grid";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

/** The page's shape while the account loads. */
export function ProfileSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="pb-14 md:pb-24">
      <span className="sr-only">{label}</span>
      <Container className="flex items-center gap-4 pt-7 md:gap-6 md:pt-[clamp(32px,4vw,56px)]">
        <Skeleton className="size-16 flex-none rounded-full md:size-[88px]" />
        <div className="flex flex-1 flex-col gap-2.5">
          <Skeleton className="h-7 w-44 md:h-9 md:w-60" />
          <Skeleton className="h-4 w-32" />
        </div>
      </Container>
      <div className="mt-6 border-b border-border md:mt-8">
        <Container className="flex h-[52px] items-center gap-9 md:h-14">
          <Skeleton className="h-4 flex-1 md:w-24 md:flex-none" />
          <Skeleton className="h-4 flex-1 md:w-24 md:flex-none" />
          <Skeleton className="h-4 flex-1 md:w-24 md:flex-none" />
        </Container>
      </div>
      <Container className="flex flex-col gap-4 pt-7 md:gap-6 md:pt-10">
        <Skeleton className="h-8 w-40" />
        <div className={catalogGridClass}>
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="flex flex-col overflow-hidden rounded-[20px] border border-border md:rounded-3xl"
            >
              <Skeleton className="aspect-video rounded-none" />
              <div className="flex flex-col gap-4 p-5 md:p-6">
                <Skeleton className="h-6 w-3/5" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

/** Placeholder while the Account forms load. */
export function AccountSkeleton() {
  return (
    <div className="flex flex-col gap-5 md:ms-[324px] md:max-w-[640px] lg:ms-[364px]">
      <Skeleton className="size-[72px] rounded-full" />
      <Skeleton className="h-[52px]" />
      <Skeleton className="h-[52px]" />
      <Skeleton className="h-12 md:w-40" />
    </div>
  );
}
