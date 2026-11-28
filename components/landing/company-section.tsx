import { Image as ImageIcon } from "lucide-react";
import { SectionTitle } from "@/components/ui/section-title";
import type { LandingContent } from "@/lib/i18n/server";

/** Company story. The photo is a placeholder until the client sends one. */
export function CompanySection({ text }: { text: LandingContent["company"] }) {
  return (
    <section
      id="company"
      className="mt-18 scroll-mt-(--header-height) border-y border-border bg-surface md:mt-0"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col gap-7 px-6 py-14 md:flex-row md:flex-wrap md:items-center md:gap-x-20 md:gap-y-12 md:px-8 md:py-[clamp(64px,8vw,112px)]">
        <div className="flex aspect-[4/3] min-w-0 flex-col items-center justify-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-border bg-background text-muted md:flex-[1_1_420px] md:rounded-3xl">
          <ImageIcon
            className="size-9 md:size-10"
            strokeWidth={1.5}
            aria-hidden
          />
          <span className="text-[14px] font-medium">{text.photo}</span>
        </div>
        <div className="flex min-w-0 flex-col gap-4 md:flex-[1_1_380px] md:gap-5">
          <SectionTitle data-reveal>{text.title}</SectionTitle>
          <p className="max-w-[460px] text-[15px] leading-[1.6] text-muted rtl:leading-[1.85] md:text-[18px]">
            {text.body}
          </p>
          <p className="max-w-[460px] text-[15px] leading-[1.6] text-muted rtl:leading-[1.85] md:text-[16px]">
            {text.story}
          </p>
        </div>
      </div>
    </section>
  );
}
