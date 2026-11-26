import { ArrowRight, Mic } from "lucide-react";
import type { LandingContent } from "@/lib/i18n/server";
import {
  Bubble,
  Caption,
  ScreenBar,
  ScreenOption,
  ScreenTitle,
  StatusDot,
} from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["chat"];
  className?: string;
};

export function ChatScreen({ text, className }: Props) {
  return (
    <PhoneFrame className={className}>
      <ScreenBar>
        <span className="flex items-center gap-2">
          <StatusDot className="size-2" />
          <ScreenTitle className="text-[17px]">{text.title}</ScreenTitle>
        </span>
        <Caption>{text.status}</Caption>
      </ScreenBar>

      {/* The data-chat hooks drive the animation in scenes/chat.ts. */}
      <div data-chat="viewport" className="min-h-0 flex-1 overflow-hidden">
        <div data-chat="track" className="relative flex flex-col gap-3">
          <Bubble from="user" data-chat="user">
            {text.user}
          </Bubble>
          <Bubble from="assistant" data-chat="question">
            {text.question}
          </Bubble>
          <div data-chat="replies" className="flex flex-wrap gap-2">
            {text.replies.map((reply, index) => (
              <span
                key={reply}
                data-selected={index === 0}
                className="flex h-8 items-center rounded-2xl border border-border px-3 text-[13px] font-medium transition-colors data-[selected=true]:border-brand data-[selected=true]:bg-brand-tint"
              >
                {reply}
              </span>
            ))}
          </div>
          <Bubble from="assistant" data-chat="answer">
            {text.answer}
          </Bubble>
          <div data-chat="start" className="flex-none">
            <ScreenOption
              selected
              className="font-bold text-brand-action"
              tail={<ArrowRight className="size-4 rtl:-scale-x-100" />}
            >
              {text.start}
            </ScreenOption>
          </div>
          <span
            data-chat="typing"
            className="invisible absolute start-0 flex h-9 items-center gap-1.5 rounded-lg rounded-es-[4px] bg-surface px-3.5 opacity-0"
          >
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 rounded-full bg-muted opacity-40"
              />
            ))}
          </span>
        </div>
      </div>

      <div className="mb-5 flex h-[46px] flex-none items-center justify-between rounded-[23px] border border-border ps-4 pe-2 text-[13.5px] text-muted">
        {text.input}
        <Mic className="size-5" strokeWidth={1.75} />
      </div>
    </PhoneFrame>
  );
}
