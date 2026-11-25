import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { LandingContent } from "@/lib/i18n/server";
import { QuestionScreen } from "./phones/question-screen";
import { ScanScreen } from "./phones/scan-screen";

type Props = {
  text: LandingContent["hero"];
  screens: LandingContent["screens"];
  appHref: string;
  coursesHref: string;
};

/** Headline and calls to action beside two phones. On mobile the phones come first. */
export function Hero({ text, screens, appHref, coursesHref }: Props) {
  return (
    <section
      id="top"
      className="mx-auto flex max-w-[1240px] flex-col gap-7 px-6 pt-5 md:flex-row md:flex-wrap md:items-center md:gap-x-14 md:gap-y-12 md:px-8 md:pt-[clamp(32px,5vw,64px)]"
    >
      <div className="flex min-w-0 flex-col gap-7 md:flex-[1_1_460px] md:items-start md:pb-8">
        <div className="flex flex-col gap-4 md:gap-7">
          <h1 className="text-[28px] leading-[1.12] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[clamp(44px,5.6vw,80px)] md:leading-none md:ltr:tracking-[-0.04em] md:rtl:text-[clamp(36px,4.6vw,64px)] md:rtl:leading-[1.35]">
            {text.title}
          </h1>
          <p className="max-w-[480px] text-[15px] leading-[1.55] text-muted rtl:leading-[1.85] md:text-[19px]">
            {text.description}
          </p>
        </div>
        <div className="flex flex-col gap-1 md:flex-row md:flex-wrap md:items-center md:gap-x-7 md:gap-y-3">
          <Button href={appHref} size="lg">
            {text.primary}
          </Button>
          <Link
            href={coursesHref}
            className="group inline-flex min-h-11 items-center justify-center gap-2 text-[16px] font-medium text-brand-action md:font-bold"
          >
            {text.secondary}
            <ArrowRight
              className="size-[18px] transition-transform group-hover:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover:-translate-x-[3px]"
              aria-hidden
            />
          </Link>
        </div>
      </div>

      {/* Decorative: the app section below describes these screens in text. */}
      <div
        aria-hidden
        className="order-first flex h-[272px] min-w-0 justify-center overflow-hidden rounded-3xl bg-surface pt-6 md:order-none md:h-[640px] md:flex-[1.1_1_540px] md:rounded-[28px] md:pt-14"
      >
        <div className="phone-crop flex h-[248px] items-start justify-center overflow-hidden md:contents">
          <ScanScreen
            text={screens.scan}
            className="relative z-[2] -me-10 max-w-none [zoom:0.6] md:-me-9 md:self-start md:[zoom:1]"
          />
          <QuestionScreen
            text={screens.question}
            className="mt-[60px] max-w-none [zoom:0.6] md:mt-[72px] md:self-start md:[zoom:1]"
          />
        </div>
      </div>
    </section>
  );
}
