import { Accordion } from "@/components/ui/accordion";
import { SectionTitle } from "@/components/ui/section-title";
import type { LandingContent } from "@/lib/i18n/server";

export function FaqSection({ text }: { text: LandingContent["faq"] }) {
  return (
    <section
      id="faq"
      className="mx-auto flex max-w-[1240px] scroll-mt-(--header-height) flex-col gap-5 px-6 pt-18 md:flex-row md:flex-wrap md:gap-x-20 md:gap-y-10 md:px-8 md:py-[clamp(64px,8vw,112px)]"
    >
      <SectionTitle data-reveal className="min-w-0 md:flex-[1_1_320px]">
        {text.title}
      </SectionTitle>
      <div className="min-w-0 md:flex-[1.6_1_460px]">
        <Accordion items={text.items} />
      </div>
    </section>
  );
}
