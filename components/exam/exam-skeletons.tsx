import { Skeleton } from "@/components/ui/skeleton";

/** Same box as the real thing, so nothing jumps when the content arrives. */
const optionRows = [0, 1, 2, 3];

function Status({ label }: { label: string }) {
  return (
    <p role="status" className="sr-only">
      {label}
    </p>
  );
}

/** The exam as it is taken: header with timer, question, options, sidebar. */
export function TakeSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true">
      <Status label={label} />
      <header className="border-b border-border">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:min-h-[72px] lg:px-8">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="hidden h-3.5 w-40 lg:block" />
          </div>
          <div className="ms-auto flex items-center gap-3">
            <Skeleton className="h-10 w-28 rounded-full" />
            <Skeleton className="h-10 w-20 lg:hidden" />
          </div>
        </div>
        <div className="flex gap-2 overflow-hidden px-4 pb-3 sm:px-6 lg:hidden">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="size-11 flex-none" />
          ))}
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-4 pt-5 pb-6 sm:px-6 lg:px-8 lg:pt-10">
        <div className="grid items-start lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-[72px]">
          <div className="flex max-w-[760px] min-w-0 flex-col">
            <div className="flex min-h-11 items-center gap-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-7 w-32 rounded-full" />
            </div>
            <Skeleton className="mt-3 h-7 w-full md:h-8" />
            <Skeleton className="mt-2 h-7 w-2/3 md:h-8" />
            <div className="mt-6 flex flex-col gap-3 md:mt-8">
              {optionRows.map((row) => (
                <Skeleton key={row} className="h-16 rounded-[16px]" />
              ))}
            </div>
            <div className="mt-8 flex items-center justify-between gap-3">
              <Skeleton className="h-[52px] w-32" />
              <Skeleton className="h-[52px] w-32" />
            </div>
          </div>
          <div className="hidden flex-col gap-5 rounded-3xl border border-border p-6 lg:flex">
            <div className="flex items-baseline justify-between">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-1.5 w-full rounded-[3px]" />
            <div className="grid grid-cols-7 justify-items-center gap-y-2.5">
              {Array.from({ length: 12 }, (_, index) => (
                <Skeleton key={index} className="size-12" />
              ))}
            </div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-[52px] w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Intro: course, title, lead, four facts, rules and the attempts card. */
export function IntroSkeleton({ label }: { label: string }) {
  return (
    <div
      aria-busy="true"
      className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <Status label={label} />
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-16">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-64 md:h-12" />
            <Skeleton className="h-5 w-full max-w-[560px]" />
            <Skeleton className="h-5 w-2/3 max-w-[400px]" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-[78px]" />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <Skeleton className="h-5 w-32" />
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-4 w-full max-w-[620px]" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-5 rounded-[20px] border border-border p-6 md:rounded-3xl md:p-7">
          <div className="flex items-baseline justify-between">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-[3px]" />
          <Skeleton className="h-16" />
          <Skeleton className="h-[52px] w-full" />
        </div>
      </div>
    </div>
  );
}

/** Result: heading, score and bar, three stats and the next-step card. */
export function ResultSkeleton({ label }: { label: string }) {
  return (
    <div
      aria-busy="true"
      className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <Status label={label} />
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-16">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-10 w-72 md:h-12" />
            <Skeleton className="h-5 w-full max-w-[560px]" />
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <Skeleton className="h-14 w-32" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-3 w-full rounded-full" />
          </div>
          <div className="grid max-w-[560px] grid-cols-3 gap-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-[84px]" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-5 rounded-[20px] border border-border p-6 md:rounded-3xl md:p-7">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-[52px] w-full" />
          <Skeleton className="h-[52px] w-full" />
        </div>
      </div>
    </div>
  );
}
