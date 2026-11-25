import { ArrowRight, Mic } from "lucide-react";
import { cn } from "@/lib/cn";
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

      <Bubble from="user">{text.user}</Bubble>
      <Bubble from="assistant">{text.question}</Bubble>
      <div className="flex flex-wrap gap-2">
        {text.replies.map((reply, index) => (
          <span
            key={reply}
            className={cn(
              "flex h-8 items-center rounded-2xl border border-border px-3 text-[13px] font-medium",
              index === 0 && "border-brand bg-brand-tint",
            )}
          >
            {reply}
          </span>
        ))}
      </div>
      <Bubble from="assistant">{text.answer}</Bubble>
      <ScreenOption
        selected
        className="font-bold text-brand-action"
        tail={<ArrowRight className="size-4 rtl:-scale-x-100" />}
      >
        {text.start}
      </ScreenOption>

      <div className="mt-auto mb-5 flex h-[46px] flex-none items-center justify-between rounded-[23px] border border-border ps-4 pe-2 text-[13.5px] text-muted">
        {text.input}
        <Mic className="size-5" strokeWidth={1.75} />
      </div>
    </PhoneFrame>
  );
}
