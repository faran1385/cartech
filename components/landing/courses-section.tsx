import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/section-title";
import type { Locale } from "@/lib/i18n/config";
import type { LandingContent } from "@/lib/i18n/server";
import { FeaturedCourses } from "./featured-courses";
import { PlayerMockup } from "./player-mockup";

type Props = {
  locale: Locale;
  text: LandingContent["courses"];
  browseHref: string;
};

export function CoursesSection({ locale, text, browseHref }: Props) {
  return (
    <section
      id="courses"
      className="scroll-mt-(--header-height) border-border md:border-t"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 pt-18 md:gap-18 md:px-8 md:py-[clamp(64px,8vw,112px)]">
        <div className="flex flex-col gap-10 md:flex-row md:flex-wrap md:items-center md:gap-x-18 md:gap-y-12">
          <div className="flex min-w-0 flex-col items-start gap-4 md:flex-[1_1_380px] md:gap-6">
            <SectionTitle data-reveal>{text.title}</SectionTitle>
            <p className="max-w-[460px] text-[15px] leading-[1.55] text-muted rtl:leading-[1.85] md:text-[18px]">
              {text.body}
            </p>
            <ul className="flex flex-col gap-3 md:gap-3.5">
              {text.points.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-[15px] font-medium md:text-[16px]"
                >
                  <span className="flex size-6 flex-none items-center justify-center rounded-full bg-brand-tint text-brand-action">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Button
              href={browseHref}
              size="lg"
              className="self-stretch md:self-start"
            >
              {text.browse}
            </Button>
          </div>

          {/* Player first on mobile, to the side on desktop. */}
          <div className="order-first min-w-0 rounded-3xl bg-surface p-4 md:order-none md:flex-[1.1_1_480px] md:rounded-[28px] md:p-8">
            <PlayerMockup text={text.player} />
          </div>
        </div>

        {/* No Suspense: the data is cached, so the cards are in the static HTML. */}
        <FeaturedCourses
          locale={locale}
          labels={{ ...text.card, empty: text.empty }}
        />
      </div>
    </section>
  );
}
