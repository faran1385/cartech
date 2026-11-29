import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { LandingContent } from "@/lib/i18n/server";
import { Caption, ScreenBar, ScreenButton, StepProgress } from "./parts";
import { PhoneFrame } from "./phone-frame";

function Instruction({
  title,
  body,
  className,
  ...props
}: ComponentProps<"div"> & { title: string; body: string }) {
  return (
    <div {...props} className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-[20px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]">
        {title}
      </span>
      <span className="text-[13.5px] leading-normal text-muted rtl:leading-[1.85]">
        {body}
      </span>
    </div>
  );
}

type Props = {
  text: LandingContent["screens"]["step"];
  className?: string;
  /** Without the phone frame around it. */
  bare?: boolean;
};

export function StepScreen({ text, className, bare }: Props) {
  return (
    <PhoneFrame className={className} bare={bare}>
      {/* The data-step hooks drive the animation in scenes/step.ts. The "next"
          texts are the following instruction, hidden until the scene shows it. */}
      <ScreenBar>
        <span className="grid *:col-start-1 *:row-start-1">
          <span data-step="progress" className="flex">
            <Caption>{text.progress}</Caption>
          </span>
          <span data-step="next-progress" className="invisible flex opacity-0">
            <Caption>{text.nextProgress}</Caption>
          </span>
        </span>
        <Caption>{text.close}</Caption>
      </ScreenBar>
      <StepProgress done={3} total={6} nextProps={{ "data-step": "fill" }} />

      <div
        data-step="viewport"
        className="-mx-4 flex min-h-0 flex-1 flex-col overflow-hidden px-4"
      >
        <div
          data-step="track"
          className="relative flex min-h-0 flex-1 flex-col gap-3"
        >
          {/* A battery with one terminal circled. */}
          <div
            data-step="art"
            className="flex h-[150px] flex-none items-center justify-center rounded-xl bg-surface text-muted"
          >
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
              className="max-h-full"
            >
              <rect x="14" y="40" width="92" height="50" rx="8" />
              <rect x="28" y="30" width="16" height="10" rx="2" />
              <rect x="76" y="30" width="16" height="10" rx="2" />
              <path d="M26 65H38M32 59V71" />
              <path d="M82 65H94" />
              <circle
                data-step="circle"
                cx="36"
                cy="30"
                r="17"
                className="stroke-brand"
                strokeDasharray="4 5"
              />
            </svg>
          </div>

          <div
            data-step="text"
            className="grid flex-none px-1 pt-1 *:col-start-1 *:row-start-1"
          >
            <Instruction
              data-step="instruction"
              title={text.title}
              body={text.body}
            />
            <Instruction
              data-step="next-instruction"
              className="invisible opacity-0"
              title={text.nextTitle}
              body={text.nextBody}
            />
          </div>

          <div
            data-step="primary"
            className="mt-auto grid flex-none *:col-start-1 *:row-start-1"
          >
            <ScreenButton data-step="answer">{text.primary}</ScreenButton>
            <ScreenButton
              data-step="next-answer"
              className="invisible opacity-0"
            >
              {text.nextPrimary}
            </ScreenButton>
          </div>
          <div
            data-step="secondary"
            className="mb-5 grid flex-none *:col-start-1 *:row-start-1"
          >
            <ScreenButton data-step="answer" variant="secondary">
              {text.secondary}
            </ScreenButton>
            <ScreenButton
              data-step="next-answer"
              variant="secondary"
              className="invisible opacity-0"
            >
              {text.nextSecondary}
            </ScreenButton>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}
