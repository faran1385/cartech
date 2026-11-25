import type { LandingContent } from "@/lib/i18n/server";
import { Caption, ScreenBar, ScreenButton, StepProgress } from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["step"];
  className?: string;
};

export function StepScreen({ text, className }: Props) {
  return (
    <PhoneFrame className={className}>
      <ScreenBar>
        <Caption>{text.progress}</Caption>
        <Caption>{text.close}</Caption>
      </ScreenBar>
      <StepProgress done={3} total={6} />

      {/* A battery with its terminal circled. */}
      <div className="flex h-[150px] flex-none items-center justify-center rounded-xl bg-surface text-muted">
        <svg
          width="150"
          height="124"
          viewBox="0 0 120 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <rect x="14" y="40" width="92" height="50" rx="8" />
          <rect x="28" y="30" width="16" height="10" rx="2" />
          <rect x="76" y="30" width="16" height="10" rx="2" />
          <path d="M26 65H38M32 59V71" />
          <path d="M82 65H94" />
          <circle
            cx="36"
            cy="30"
            r="17"
            className="stroke-brand"
            strokeDasharray="4 5"
          />
        </svg>
      </div>

      <div className="flex flex-col gap-1.5 px-1 pt-1">
        <span className="text-[20px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]">
          {text.title}
        </span>
        <span className="text-[13.5px] leading-normal text-muted rtl:leading-[1.85]">
          {text.body}
        </span>
      </div>
      <ScreenButton className="mt-auto">{text.primary}</ScreenButton>
      <ScreenButton variant="secondary" className="mb-5">
        {text.secondary}
      </ScreenButton>
    </PhoneFrame>
  );
}
