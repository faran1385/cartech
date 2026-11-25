import { Battery, Check, Disc, Ellipsis, Gauge } from "lucide-react";
import type { LandingContent } from "@/lib/i18n/server";
import { Caption, ScreenBar, ScreenOption, StepProgress } from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["question"];
  className?: string;
};

export function QuestionScreen({ text, className }: Props) {
  return (
    <PhoneFrame className={className}>
      <ScreenBar>
        <Caption>{text.progress}</Caption>
        <Caption>{text.close}</Caption>
      </ScreenBar>
      <StepProgress done={2} total={6} />

      <div className="flex flex-col gap-1.5 px-1 pt-2 pb-1">
        <span className="text-[22px] leading-[1.15] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.4]">
          {text.title}
        </span>
        <Caption className="text-[13px]">{text.hint}</Caption>
      </div>

      <ScreenOption icon={<Gauge className="size-4" />}>
        {text.engine}
      </ScreenOption>
      <ScreenOption
        selected
        icon={<Battery className="size-4" />}
        tail={<Check className="size-4" strokeWidth={2.5} />}
      >
        {text.battery}
      </ScreenOption>
      <ScreenOption icon={<Disc className="size-4" />}>
        {text.brakes}
      </ScreenOption>
      <ScreenOption icon={<Ellipsis className="size-4" />}>
        {text.other}
      </ScreenOption>
      <Caption className="pt-1.5 text-center">{text.ask}</Caption>
    </PhoneFrame>
  );
}
