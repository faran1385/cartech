import { MessageSquare, Phone, User } from "lucide-react";
import type { LandingContent } from "@/lib/i18n/server";
import {
  Bubble,
  Caption,
  ScreenBar,
  ScreenButton,
  ScreenOption,
  ScreenTitle,
  StatusDot,
} from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["support"];
  className?: string;
};

export function SupportScreen({ text, className }: Props) {
  return (
    <PhoneFrame className={className}>
      <ScreenBar>
        <ScreenTitle>{text.title}</ScreenTitle>
        <span className="flex h-7 items-center rounded-lg bg-surface px-3 text-[12px] font-bold">
          {text.credits}
        </span>
      </ScreenBar>

      <div className="flex items-center gap-3 rounded-2xl bg-surface p-3">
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

      <Bubble from="assistant">{text.greeting}</Bubble>
      <ScreenOption icon={<MessageSquare className="size-4" />}>
        {text.message}
      </ScreenOption>
      <ScreenOption
        icon={<Phone className="size-4" />}
        tail={<span className="text-[12px]">{text.callNote}</span>}
      >
        {text.call}
      </ScreenOption>
      <ScreenButton className="mt-auto mb-5">{text.buy}</ScreenButton>
    </PhoneFrame>
  );
}
