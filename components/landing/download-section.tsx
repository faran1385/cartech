import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/section-title";
import { cn } from "@/lib/cn";
import type { LandingContent } from "@/lib/i18n/server";

/** Closing blue band with the two store links. */
export function DownloadSection({
  text,
}: {
  text: LandingContent["download"];
}) {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pt-18 md:px-8 md:pt-0 md:pb-[clamp(64px,8vw,112px)]">
      <div className="flex flex-col gap-6 rounded-3xl bg-brand-action px-6 py-8 text-on-brand md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-12 md:gap-y-8 md:rounded-[28px] md:px-[clamp(24px,5vw,64px)] md:py-[clamp(40px,6vw,72px)]">
        <SectionTitle data-reveal className="md:max-w-[560px] md:flex-[1_1_360px] md:text-[clamp(32px,3.8vw,52px)] md:leading-[1.05] md:rtl:text-[clamp(26px,3.2vw,42px)] md:rtl:leading-[1.35]">
          {text.title}
        </SectionTitle>
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap">
          {text.stores.map((store, index) => (
            <Button
              key={store.label}
              href={store.href}
              size="lg"
              className={cn(
                // The default blue focus ring would vanish on the blue band.
                "focus-visible:outline-on-brand",
                index === 0
                  ? "bg-on-brand text-brand-action"
                  : "border-[1.5px] border-current bg-transparent",
              )}
            >
              {store.label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
