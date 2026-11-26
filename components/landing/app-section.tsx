import { SectionTitle } from "@/components/ui/section-title";
import type { Locale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/format";
import type { LandingContent } from "@/lib/i18n/server";
import { FeatureCard } from "./feature-card";
import { ChatScreen } from "./phones/chat-screen";
import { QuestionScreen } from "./phones/question-screen";
import { ScanScreen } from "./phones/scan-screen";
import { ScreenAnimation } from "./phones/screen-animation";
import { StepScreen } from "./phones/step-screen";
import { SupportScreen } from "./phones/support-screen";
import { StepCard } from "./step-card";

type Props = {
  locale: Locale;
  text: LandingContent["app"];
  screens: LandingContent["screens"];
};

/** The app: three guided steps, then the chatbot and human support. */
export function AppSection({ locale, text, screens }: Props) {
  const steps = [
    {
      ...text.steps.scan,
      screen: (
        <ScreenAnimation scene="scan">
          <ScanScreen text={screens.scan} />
        </ScreenAnimation>
      ),
      windowClassName: "[--crop-fade:84%]",
    },
    {
      ...text.steps.narrow,
      screen: (
        <ScreenAnimation scene="question">
          <QuestionScreen text={screens.question} />
        </ScreenAnimation>
      ),
      windowClassName: "[--crop-fade:84%]",
    },
    { ...text.steps.fix, screen: <StepScreen text={screens.step} /> },
  ];
  const counterTotal = text.counterTotal.replace(
    "{total}",
    formatNumber(locale, steps.length),
  );

  return (
    <section
      id="app"
      className="mx-auto flex max-w-[1240px] scroll-mt-14 flex-col gap-7 px-6 pt-18 md:scroll-mt-0 md:gap-6 md:px-8 md:py-[clamp(64px,8vw,112px)]"
    >
      <SectionTitle className="max-w-[720px] md:pb-6">
        {text.title}
      </SectionTitle>

      <ol className="flex flex-col gap-5 md:flex-row md:flex-wrap md:gap-x-8 md:gap-y-10 md:rounded-[28px] md:bg-surface md:px-10 md:pt-12">
        {steps.map((step, index) => (
          <StepCard
            key={step.title}
            locale={locale}
            index={index}
            counterTotal={counterTotal}
            title={step.title}
            body={step.body}
            windowClassName={
              "windowClassName" in step ? step.windowClassName : undefined
            }
          >
            {step.screen}
          </StepCard>
        ))}
      </ol>

      <div className="flex flex-col gap-5 md:flex-row md:flex-wrap md:gap-6">
        <FeatureCard {...text.chat} windowClassName="[--crop-fade:84%]">
          <ScreenAnimation scene="chat">
            <ChatScreen text={screens.chat} />
          </ScreenAnimation>
        </FeatureCard>
        <FeatureCard
          {...text.support}
          tone="tint"
          windowClassName="[--crop-fade:84%]"
        >
          <ScreenAnimation scene="support">
            <SupportScreen text={screens.support} />
          </ScreenAnimation>
        </FeatureCard>
      </div>
    </section>
  );
}
