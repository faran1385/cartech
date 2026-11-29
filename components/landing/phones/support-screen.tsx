import { ArrowUp, MessageSquare, Phone, User } from "lucide-react";
import type { LandingContent } from "@/lib/i18n/server";
import {
  Bubble,
  Caption,
  ScreenBar,
  ScreenButton,
  ScreenOption,
  ScreenTitle,
  StatusDot,
  TypingDots,
} from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["support"];
  className?: string;
  /** Without the phone frame around it. */
  bare?: boolean;
};

export function SupportScreen({ text, className, bare }: Props) {
  return (
    <PhoneFrame className={className} bare={bare}>
      <ScreenBar>
        <ScreenTitle>{text.title}</ScreenTitle>
        <span className="flex h-7 items-center rounded-lg bg-surface px-3 text-[12px] font-bold">
          {text.credits}
        </span>
      </ScreenBar>

      {/* The data-support hooks drive the animation in scenes/support.ts.
          Without it the screen shows the menu; the conversation is hidden. */}
      <div
        data-support="viewport"
        className="relative -mx-4 flex min-h-0 flex-1 flex-col overflow-hidden px-4"
      >
        <div
          data-support="track"
          className="relative flex min-h-0 flex-1 flex-col gap-3"
        >
          <div className="flex flex-none items-center gap-3 rounded-2xl bg-surface p-3">
            <span className="flex size-10 flex-none items-center justify-center rounded-full bg-brand-action text-on-brand">
              <User className="size-5" strokeWidth={1.75} />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] font-bold">{text.team}</span>
              <Caption className="flex items-center gap-1.5">
                <StatusDot />
                {text.available}
              </Caption>
            </div>
          </div>

          <Bubble from="assistant" data-support="greeting">
            {text.greeting}
          </Bubble>
          <div data-support="menu" className="relative flex-none">
            <ScreenOption icon={<MessageSquare className="size-4" />}>
              {text.message}
            </ScreenOption>
            <span
              data-support="tap"
              className="invisible absolute inset-0 rounded-lg border border-brand bg-brand-tint opacity-0"
            />
          </div>
          <div data-support="menu" className="flex-none">
            <ScreenOption
              icon={<Phone className="size-4" />}
              tail={<span className="text-[12px]">{text.callNote}</span>}
            >
              {text.call}
            </ScreenOption>
          </div>
          <ScreenButton data-support="menu" className="mt-auto mb-5">
            {text.buy}
          </ScreenButton>

          <div
            data-support="thread"
            className="absolute inset-x-0 flex flex-col gap-3"
          >
            <Bubble
              from="user"
              data-support="reply"
              className="invisible opacity-0"
            >
              {text.reply}
            </Bubble>
            <Bubble
              from="assistant"
              data-support="answer"
              className="invisible opacity-0"
            >
              {text.answer}
            </Bubble>
            <TypingDots data-support="typing" />
          </div>
        </div>

        <div
          data-support="composer"
          className="invisible absolute inset-x-4 top-0 flex h-11 items-center gap-2 rounded-[22px] border border-border bg-background ps-4 pe-1.5 text-[13.5px] opacity-0"
        >
          {/* Aligned to the end, so a long draft scrolls like a real field. */}
          <span className="flex min-w-0 flex-1 justify-end overflow-hidden whitespace-nowrap">
            <span className="grid min-w-full flex-none *:col-start-1 *:row-start-1">
              <span data-support="placeholder" className="text-muted">
                {text.input}
              </span>
              {/* Typed in by the scene, from data-text. */}
              <span data-support="draft" data-text={text.reply} />
            </span>
          </span>
          <span
            data-support="send"
            className="flex size-8 flex-none items-center justify-center rounded-full bg-brand-action text-on-brand"
          >
            <ArrowUp className="size-4" strokeWidth={2.25} />
          </span>
        </div>
      </div>
    </PhoneFrame>
  );
}
