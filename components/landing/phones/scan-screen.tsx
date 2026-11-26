import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LandingContent } from "@/lib/i18n/server";
import {
  Caption,
  ScreenBar,
  ScreenButton,
  ScreenOption,
  ScreenTitle,
} from "./parts";
import { PhoneFrame } from "./phone-frame";

type Props = {
  text: LandingContent["screens"]["scan"];
  className?: string;
};

const corner = "absolute size-6 border-brand";

/** The car outline inside the scanner viewfinder. */
function CarOutline() {
  return (
    <svg
      data-scan="car"
      width="196"
      height="82"
      viewBox="0 0 240 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 72V60Q14 54 20 52L54 46L74 24Q77 20 83 20H150Q157 20 162 25L184 48L214 53Q228 55 228 64V72H14Z" />
      <path d="M84 46L94 27H146Q150 27 153 30L168 46Z" />
      <path d="M120 27V46" />
      <circle cx="62" cy="74" r="16" className="fill-surface" />
      <circle cx="62" cy="74" r="6" />
      <circle cx="180" cy="74" r="16" className="fill-surface" />
      <circle cx="180" cy="74" r="6" />
    </svg>
  );
}

export function ScanScreen({ text, className }: Props) {
  const chevron = (
    <ChevronRight className="size-4 rtl:-scale-x-100" strokeWidth={2} />
  );

  return (
    <PhoneFrame className={className}>
      <ScreenBar>
        <ScreenTitle>{text.title}</ScreenTitle>
        <Caption>{text.action}</Caption>
      </ScreenBar>

      <div className="flex flex-none gap-1 rounded-md bg-surface p-1">
        {[text.model, text.code, text.scan].map((tab, index) => (
          <span
            key={tab}
            className={cn(
              "flex h-[34px] flex-1 items-center justify-center rounded-[9px] text-[13px] font-medium text-muted",
              index === 2 &&
                "bg-background font-bold text-brand-action shadow-chip",
            )}
          >
            {tab}
          </span>
        ))}
      </div>

      {/* The data-scan hooks drive the animation in scenes/scan.ts. */}
      <div
        data-scan="viewfinder"
        className="relative flex h-[230px] flex-none items-center justify-center rounded-xl bg-surface text-muted"
      >
        <span
          data-scan="corner"
          className={cn(
            corner,
            "top-3.5 left-3.5 rounded-tl-[8px] border-t-3 border-l-3",
          )}
        />
        <span
          data-scan="corner"
          className={cn(
            corner,
            "top-3.5 right-3.5 rounded-tr-[8px] border-t-3 border-r-3",
          )}
        />
        <span
          data-scan="corner"
          className={cn(
            corner,
            "bottom-3.5 left-3.5 rounded-bl-[8px] border-b-3 border-l-3",
          )}
        />
        <span
          data-scan="corner"
          className={cn(
            corner,
            "right-3.5 bottom-3.5 rounded-br-[8px] border-r-3 border-b-3",
          )}
        />
        <CarOutline />
        <span
          data-scan="line"
          className="absolute inset-x-[22px] top-[46%] h-0.5 bg-brand"
        />
        <span
          data-scan="dot"
          className="absolute top-1/2 left-[72%] size-3 rounded-full bg-warning shadow-[0_0_0_6px_color-mix(in_srgb,var(--warning)_25%,transparent)]"
        />
        <span
          data-scan="finding"
          className="absolute inset-x-0 top-4 mx-auto flex h-7 w-fit items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-[12px] font-bold whitespace-nowrap text-foreground"
        >
          <span className="size-[7px] rounded-full bg-warning" />
          {text.finding}
        </span>
      </div>

      <Caption className="px-1 pt-0.5">{text.manual}</Caption>
      <ScreenOption tail={chevron}>{text.carModel}</ScreenOption>
      <ScreenOption tail={chevron}>{text.errorCode}</ScreenOption>
      <ScreenButton className="mt-auto mb-5">{text.start}</ScreenButton>
    </PhoneFrame>
  );
}
