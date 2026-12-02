import { Clock } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";

/** Below this the timer turns amber. */
export const LOW_SECONDS = 300;

type Props = {
  locale: Locale;
  seconds: number;
  text: ExamContent["take"];
};

/** Time left, always on screen. It turns amber for the last five minutes. */
export function ExamTimer({ locale, seconds, text }: Props) {
  const clock = formatClock(locale, seconds);
  return (
    <span
      role="timer"
      aria-label={text.timerLabel.replace("{time}", clock)}
      className={cn(
        "tabular inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-base font-bold whitespace-nowrap",
        seconds <= LOW_SECONDS && "border-warning bg-warning/15",
      )}
    >
      <Clock className="size-[18px]" strokeWidth={1.75} aria-hidden />
      <bdi dir="ltr">{clock}</bdi>
      <span
        className={cn(
          "hidden text-sm font-normal sm:inline",
          seconds <= LOW_SECONDS ? "text-foreground" : "text-muted",
        )}
      >
        {text.timerLeft}
      </span>
    </span>
  );
}
