"use client";

import { Award, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks/use-countdown";
import { cn } from "@/lib/cn";
import { formatNumber, formatPercent, formatWait } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";
import type { ExamInfo } from "@/types/exam";

type Props = {
  locale: Locale;
  text: ExamContent["attempts"];
  wait: ExamContent["wait"];
  info: ExamInfo;
  /** The cooldown after a round, in words: "6 hours". */
  cooldownLabel: string;
  hrefs: {
    start: string;
    course: string;
    /** null when the exam gives no certificate. */
    certificate: string | null;
  };
};

const cardClass =
  "flex flex-col gap-5 rounded-[20px] border border-border bg-background p-6 md:rounded-3xl md:p-7";

/** One finished attempt of this round. */
function AttemptRow({
  locale,
  text,
  pass,
  attempt,
}: {
  locale: Locale;
  text: Props["text"];
  pass: number;
  attempt: ExamInfo["attempts"][number];
}) {
  const percent = formatPercent(locale, attempt.percent);
  return (
    <li className="flex items-center justify-between gap-3 rounded-[14px] bg-surface px-4 py-3.5">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[15px] font-medium">
          {text.row.replace("{number}", formatNumber(locale, attempt.number))}
        </span>
        <span className="text-sm text-muted">
          {(attempt.passed ? text.rowPassed : text.rowFailed)
            .replace("{percent}", percent)
            .replace("{pass}", formatPercent(locale, pass))}
        </span>
      </span>
      <span
        className={cn(
          "inline-flex h-7 flex-none items-center gap-1.5 rounded-full border bg-background px-3 text-[13px] font-medium whitespace-nowrap",
          attempt.passed ? "border-success" : "border-error",
        )}
      >
        {attempt.passed ? (
          <Check
            className="size-3.5 text-success"
            strokeWidth={2.25}
            aria-hidden
          />
        ) : (
          <X className="size-3.5 text-error" strokeWidth={2.25} aria-hidden />
        )}
        {attempt.passed ? text.tagPassed : text.tagFailed}
      </span>
    </li>
  );
}

/**
 * Where the person is in this round of attempts, and what they can do now.
 * Attempts are used one after another with no wait; only when the last one of
 * a round is used without passing does a wait start, and when it ends the
 * attempts begin again.
 */
export function AttemptsCard({
  locale,
  text,
  wait,
  info,
  cooldownLabel,
  hrefs,
}: Props) {
  const { rules, attempts, passed } = info;
  const { left } = useCountdown(info.retryAfterSeconds ?? 0);

  if (passed) {
    return (
      <div className={cardClass}>
        <span className="flex size-11 items-center justify-center rounded-md bg-success/15 text-success">
          <Award className="size-6" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-[22px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]">
            {text.passedTitle}
          </h2>
          <p className="leading-[1.5] text-muted rtl:leading-[1.9]">
            {text.passedText.replace(
              "{percent}",
              formatPercent(locale, passed.percent),
            )}
          </p>
        </div>
        <ul className="flex flex-col gap-2.5">
          {attempts.map((attempt) => (
            <AttemptRow
              key={attempt.number}
              locale={locale}
              text={text}
              pass={rules.passPercent}
              attempt={attempt}
            />
          ))}
        </ul>
        <div className="flex flex-col gap-2.5">
          {hrefs.certificate && (
            <Button
              href={hrefs.certificate}
              className="h-[52px] w-full font-bold"
            >
              {text.certificate}
            </Button>
          )}
          <Button
            href={hrefs.course}
            variant={hrefs.certificate ? "secondary" : "primary"}
            className="h-[52px] w-full"
          >
            {text.backToCourse}
          </Button>
        </div>
      </div>
    );
  }

  const waiting = info.retryAfterSeconds !== null && left > 0;
  // The wait is over: a new round, with nothing used yet.
  const renewed = info.retryAfterSeconds !== null && left === 0;
  const shown = renewed ? [] : attempts;
  const used = shown.length;
  const max = rules.maxAttempts;
  const timeLimit = formatNumber(
    locale,
    Math.round(rules.timeLimitSeconds / 60),
  );

  return (
    <div className={cardClass}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">{text.title}</h2>
        <span className="text-sm text-muted">
          <strong className="font-bold text-foreground">
            {text.usedOf
              .replace("{used}", formatNumber(locale, used))
              .replace("{max}", formatNumber(locale, max))}
          </strong>{" "}
          {text.used}
        </span>
      </div>

      <div className="flex h-1.5 gap-[3px]" aria-hidden>
        {Array.from({ length: max }, (_, index) => (
          <i
            key={index}
            className={cn(
              "flex-1 rounded-[3px] bg-border",
              index < used && "bg-brand-action",
            )}
          />
        ))}
      </div>

      {used > 0 && (
        <ul className="flex flex-col gap-2.5">
          {shown.map((attempt) => (
            <AttemptRow
              key={attempt.number}
              locale={locale}
              text={text}
              pass={rules.passPercent}
              attempt={attempt}
            />
          ))}
        </ul>
      )}

      {waiting ? (
        <>
          <div className="flex flex-col gap-1" role="timer">
            <span className="text-sm text-muted">{text.lockedLabel}</span>
            <span className="tabular text-[32px] leading-[1.1] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]">
              {formatWait(locale, left, wait)}
            </span>
            <p className="mt-1 text-sm leading-[1.5] text-muted rtl:leading-[1.9]">
              {text.lockedNote.replaceAll("{max}", formatNumber(locale, max))}
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled
              className="h-[52px] w-full cursor-not-allowed rounded-lg border border-border bg-surface font-bold text-muted"
            >
              {text.start}
            </button>
            <Button
              href={hrefs.course}
              variant="secondary"
              className="h-[52px] w-full"
            >
              {text.rewatch}
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          {renewed && (
            <div className="flex flex-col gap-0.5">
              <span className="font-bold">{text.unlockedTitle}</span>
              <span className="text-sm text-muted">
                {text.unlockedNote.replace("{max}", formatNumber(locale, max))}
              </span>
            </div>
          )}
          <Button href={hrefs.start} className="h-[52px] w-full font-bold">
            {text.start}
          </Button>
          <p className="text-sm leading-[1.5] text-muted rtl:leading-[1.9]">
            {used === max - 1 && used > 0
              ? text.lastAttempt.replace("{wait}", cooldownLabel)
              : text.startHint.replace("{minutes}", timeLimit)}
          </p>
        </div>
      )}
    </div>
  );
}
