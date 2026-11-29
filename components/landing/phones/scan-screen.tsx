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
  /** Without the phone frame around it. */
  bare?: boolean;
};

const corner = "absolute size-6 border-brand";

/**
 * The sports car inside the scanner viewfinder. The scene draws the shapes in
 * this order, and each path stays one unbroken stroke so it draws cleanly.
 */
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
      {/* Low body: short tail, long falling nose, open wheel arches. */}
      <path d="M36 72H20Q13 72 13 65V52Q13 47 19 46L44 42C66 31 86 25 108 25C129 25 143 31 162 43C186 45 208 50 222 57Q230 61 230 66Q230 72 222 72H204A20 20 0 0 0 164 72H76A20 20 0 0 0 36 72Z" />
      {/* Rear wing. */}
      <path d="M7 35H33H15L20 46" />
      {/* Windows. */}
      <path d="M70 41C83 34 94 31 108 31C123 31 135 35 148 43Z" />
      <path d="M112 31L106 42" />
      {/* Side intake running into the skirt line. */}
      <path d="M96 49C84 50 77 55 78 63H162" />
      {/* Headlight. */}
      <path d="M205 54Q213 56 219 60" />
      <circle cx="56" cy="72" r="16" />
      <circle cx="56" cy="72" r="11" />
      <path d="M56 62L56 72L65.5 68.9L56 72L61.9 80.1L56 72L50.1 80.1L56 72L46.5 68.9" />
      <circle cx="184" cy="72" r="16" />
      <circle cx="184" cy="72" r="11" />
      <path d="M184 62L184 72L193.5 68.9L184 72L189.9 80.1L184 72L178.1 80.1L184 72L174.5 68.9" />
    </svg>
  );
}

export function ScanScreen({ text, className, bare }: Props) {
  const chevron = (
    <ChevronRight className="size-4 rtl:-scale-x-100" strokeWidth={2} />
  );

  return (
    <PhoneFrame className={className} bare={bare}>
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
          className="absolute top-[calc(50%-7px)] left-[72%] size-3 rounded-full bg-warning shadow-[0_0_0_6px_color-mix(in_srgb,var(--warning)_25%,transparent)]"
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
