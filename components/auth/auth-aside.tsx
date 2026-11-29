import { ChatScreen } from "@/components/landing/phones/chat-screen";
import { PhoneFrame } from "@/components/landing/phones/phone-frame";
import { QuestionScreen } from "@/components/landing/phones/question-screen";
import { ScanScreen } from "@/components/landing/phones/scan-screen";
import { StepScreen } from "@/components/landing/phones/step-screen";
import { SupportScreen } from "@/components/landing/phones/support-screen";
import { cn } from "@/lib/cn";
import type { AuthContent, LandingContent } from "@/lib/i18n/server";
import { AsidePhone } from "./aside-phone";

type Props = {
  text: AuthContent["aside"];
  screens: LandingContent["screens"];
};

/** Wide screens only: what the account is for, with the app's screens. */
export function AuthAside({ text, screens }: Props) {
  // The order they play in. The first one is the still picture.
  const slides = [
    { name: "scan", screen: <ScanScreen bare text={screens.scan} /> },
    {
      name: "question",
      screen: <QuestionScreen bare text={screens.question} />,
    },
    { name: "step", screen: <StepScreen bare text={screens.step} /> },
    { name: "chat", screen: <ChatScreen bare text={screens.chat} /> },
    {
      name: "support",
      screen: <SupportScreen bare text={screens.support} />,
    },
  ];

  return (
    <aside
      aria-hidden
      // Shorter than the page and centred beside the form.
      className="my-8 me-8 hidden h-[clamp(560px,calc(100dvh-200px),640px)] min-w-0 flex-1 flex-col self-center overflow-hidden rounded-[28px] bg-surface min-[900px]:flex"
    >
      <div className="flex max-w-[480px] flex-col gap-3.5 px-[clamp(32px,4vw,56px)] pt-[clamp(32px,4vw,48px)]">
        <p className="text-[clamp(26px,2.4vw,32px)] leading-[1.12] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4]">
          {text.title}
        </p>
        <p className="text-[17px] leading-[1.55] text-muted rtl:leading-[1.8]">
          {text.text}
        </p>
      </div>
      <AsidePhone>
        <PhoneFrame>
          {/* One frame, with the screens stacked inside it. */}
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]">
            {slides.map((slide, index) => (
              <div
                key={slide.name}
                data-aside-screen={slide.name}
                className={cn(
                  "col-start-1 row-start-1 flex min-h-0 flex-col",
                  index > 0 && "invisible",
                )}
              >
                {slide.screen}
              </div>
            ))}
          </div>
        </PhoneFrame>
      </AsidePhone>
    </aside>
  );
}
