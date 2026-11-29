import { Battery, Check, Disc, Ellipsis, Gauge } from "lucide-react";
import type { LandingContent } from "@/lib/i18n/server";
import { Caption, ScreenBar, ScreenOption, StepProgress } from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["question"];
  className?: string;
  /** Without the phone frame around it. */
  bare?: boolean;
};

export function QuestionScreen({ text, className, bare }: Props) {
  return (
    <PhoneFrame className={className} bare={bare}>
      {/* The data-question hooks drive the animation in scenes/question.ts. */}
      <ScreenBar>
        <span className="grid *:col-start-1 *:row-start-1">
          <span data-question="progress" className="flex">
            <Caption>{text.progress}</Caption>
          </span>
          <span
            data-question="next-progress"
            className="invisible flex opacity-0"
          >
            <Caption>{text.nextProgress}</Caption>
          </span>
        </span>
        <Caption>{text.close}</Caption>
      </ScreenBar>
      <StepProgress
        done={2}
        total={6}
        nextProps={{ "data-question": "fill" }}
      />

      <div className="flex flex-col gap-1.5 px-1 pt-2 pb-1">
        <span className="text-[22px] leading-[1.15] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.4]">
          {text.title}
        </span>
        <Caption className="text-[13px]">{text.hint}</Caption>
      </div>

      <ScreenOption data-question="option" icon={<Gauge className="size-4" />}>
        {text.engine}
      </ScreenOption>
      <div
        data-question="option"
        className="relative flex-none overflow-hidden rounded-lg"
      >
        <ScreenOption
          selected
          data-question="choice"
          icon={<Battery className="size-4" />}
          tail={
            <Check data-question="check" className="size-4" strokeWidth={2.5} />
          }
        >
          {text.battery}
        </ScreenOption>
        {/* The tap. */}
        <span
          data-question="ripple"
          className="pointer-events-none invisible absolute top-1/2 left-1/2 -mt-6 -ml-6 size-12 rounded-full bg-brand opacity-0"
        />
      </div>
      <ScreenOption data-question="option" icon={<Disc className="size-4" />}>
        {text.brakes}
      </ScreenOption>
      <ScreenOption
        data-question="option"
        icon={<Ellipsis className="size-4" />}
      >
        {text.other}
      </ScreenOption>
      <div data-question="option" className="flex justify-center pt-1.5">
        <Caption>{text.ask}</Caption>
      </div>
    </PhoneFrame>
  );
}
