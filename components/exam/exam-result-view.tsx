"use client";

import { Award, CircleCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCountdown } from "@/hooks/use-countdown";
import { cn } from "@/lib/cn";
import { examHref, type ExamCarry } from "@/lib/exam/href";
import { useSavedResult } from "@/lib/exam/saved";
import {
  formatCount,
  formatNumber,
  formatPercent,
  formatWait,
} from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";
import type { ExamResult } from "@/types/exam";

type Props = {
  locale: Locale;
  slug: string;
  exam: string;
  title: string;
  courseTitle: string;
  courseHref: string;
  carry: ExamCarry;
  text: ExamContent["result"];
  wait: ExamContent["wait"];
};

const cardClass =
  "flex flex-col gap-5 rounded-[20px] border border-border bg-background p-6 md:rounded-3xl md:p-7";

const headingClass =
  "text-[22px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]";

const bodyClass = "leading-[1.5] text-muted rtl:leading-[1.9]";

function Waiting({
  locale,
  text,
  wait,
  result,
  startHref,
  courseHref,
}: {
  locale: Locale;
  text: ExamContent["result"];
  wait: ExamContent["wait"];
  result: ExamResult;
  startHref: string;
  courseHref: string;
}) {
  const { left } = useCountdown(result.retryAfterSeconds ?? 0);
  const max = formatNumber(locale, result.maxAttempts);

  // The wait is over: a new round.
  if (left === 0) {
    return (
      <div className={cardClass}>
        <div className="flex flex-col gap-2">
          <h2 className={headingClass}>{text.wait.doneTitle}</h2>
          <p className={bodyClass}>
            {text.wait.doneText.replace("{max}", max)}
          </p>
        </div>
        <Button href={startHref} className="h-[52px] w-full font-bold">
          {text.wait.start}
        </Button>
      </div>
    );
  }

  const clock = formatWait(locale, left, wait);
  return (
    <div className={cardClass}>
      <div className="flex flex-col gap-2">
        <h2 className={headingClass}>{text.wait.title}</h2>
        <p className={bodyClass}>
          {text.wait.text
            .replace("{pass}", formatPercent(locale, result.passPercent))
            .replace("{max}", max)}
        </p>
      </div>
      <div className="flex flex-col gap-1 rounded-md bg-surface px-4 py-3.5">
        <span className="text-sm text-muted">{text.wait.label}</span>
        <span role="timer" className="tabular text-xl font-bold">
          {clock}
        </span>
      </div>
      <div className="flex flex-col gap-2.5">
        <Button disabled className="h-[52px] w-full">
          {text.wait.button.replace("{wait}", clock)}
        </Button>
        <Button
          href={courseHref}
          variant="secondary"
          className="h-[52px] w-full"
        >
          {text.wait.rewatch}
        </Button>
      </div>
    </div>
  );
}

/** What someone sees after handing in: the score and what to do next. */
export function ExamResultView({
  locale,
  slug,
  exam,
  title,
  courseTitle,
  courseHref,
  carry,
  text,
  wait,
}: Props) {
  const router = useRouter();
  const result = useSavedResult(slug, exam);
  const missing = result === null;
  const introHref = examHref(locale, slug, exam, "intro", carry);

  // Opened without handing in an exam in this tab (a bookmark, a new tab).
  useEffect(() => {
    if (missing) router.replace(introHref);
  }, [missing, router, introHref]);

  if (!result) {
    return (
      <main
        aria-busy="true"
        className="mx-auto flex max-w-[1100px] flex-col gap-4 px-6 py-16"
      >
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-40 w-full max-w-xl" />
      </main>
    );
  }

  const num = (value: number) => formatNumber(locale, value);
  const pass = formatPercent(locale, result.passPercent);
  const percent = formatPercent(locale, result.percent);
  const startHref = examHref(locale, slug, exam, "take", {
    demo: carry.demo,
    scenario: "fresh",
  });
  const retryHref = examHref(locale, slug, exam, "take", carry);
  const certificateHref = result.certificateId
    ? localizedHref(locale, `/certificate/${result.certificateId}`)
    : null;

  const lead = result.passed
    ? certificateHref
      ? text.passedLeadCertificate
      : text.passedLead
    : result.retryAfterSeconds === null
      ? text.failedLeadRetry
      : text.failedLeadWait;

  const stats = [
    [text.stats.correct, result.correct, "text-success"],
    [text.stats.wrong, result.wrong, "text-error"],
    [text.stats.unanswered, result.blank, "text-muted"],
  ] as const;

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-16">
        <section className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <p className="text-[15px] text-muted">
              {text.eyebrow
                .replace("{exam}", title)
                .replace("{number}", num(result.attemptNumber))
                .replace("{max}", num(result.maxAttempts))}
            </p>
            <h1
              tabIndex={-1}
              className={cn(
                "text-[32px] leading-[1.1] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[44px]",
                result.passed ? "text-success" : "text-foreground",
              )}
            >
              {result.passed ? text.passedTitle : text.failedTitle}
            </h1>
            <p className="max-w-[560px] text-[17px] leading-[1.5] text-muted rtl:leading-[1.9]">
              {lead.replace("{pass}", pass)}
            </p>
          </div>

          <div
            role="img"
            aria-label={text.barLabel
              .replace("{percent}", percent)
              .replace("{pass}", pass)}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="tabular text-[56px] leading-none font-bold ltr:tracking-[-0.04em]">
                {percent}
              </span>
              <span className="text-[15px] text-muted">
                {text.scoreOf
                  .replace("{correct}", num(result.correct))
                  .replace("{total}", num(result.total))}
              </span>
            </div>
            <div className="relative h-3 rounded-full bg-border">
              <div
                className={cn(
                  "motion-safe:animate-[exam-fill_700ms_ease-out] h-full rounded-full",
                  result.passed ? "bg-success" : "bg-brand-action",
                )}
                style={{ width: `${result.percent}%` }}
              />
              <i
                aria-hidden
                className="absolute -top-1 h-5 w-0.5 rounded-full bg-foreground"
                style={{ insetInlineStart: `${result.passPercent}%` }}
              />
            </div>
            <span
              className="text-sm text-muted"
              style={{
                marginInlineStart: `calc(${result.passPercent}% - 40px)`,
              }}
            >
              {text.passMark.replace("{percent}", pass)}
            </span>
          </div>

          <dl className="grid max-w-[560px] grid-cols-3 gap-3">
            {stats.map(([label, value, tone]) => (
              <div
                key={label}
                className="flex flex-col gap-1 rounded-md border border-border px-4 py-3.5"
              >
                <dd className={cn("tabular text-2xl font-bold", tone)}>
                  {num(value)}
                </dd>
                <dt className="text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <aside aria-label={text.nextStep}>
          {result.passed && certificateHref ? (
            <div className={cardClass}>
              <span className="flex size-11 items-center justify-center rounded-md bg-success/15 text-success">
                <Award className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="flex flex-col gap-2">
                <h2 className={headingClass}>{text.certificate.title}</h2>
                <p className={bodyClass}>
                  {text.certificate.text.replace("{course}", courseTitle)}
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <Button
                  href={certificateHref}
                  className="h-[52px] w-full font-bold"
                >
                  {text.certificate.view}
                </Button>
                <Button
                  href={courseHref}
                  variant="secondary"
                  className="h-[52px] w-full"
                >
                  {text.certificate.back}
                </Button>
              </div>
            </div>
          ) : result.passed ? (
            <div className={cardClass}>
              <span className="flex size-11 items-center justify-center rounded-md bg-success/15 text-success">
                <CircleCheck
                  className="size-6"
                  strokeWidth={1.75}
                  aria-hidden
                />
              </span>
              <div className="flex flex-col gap-2">
                <h2 className={headingClass}>{text.complete.title}</h2>
                <p className={bodyClass}>
                  {text.complete.text.replace("{course}", courseTitle)}
                </p>
              </div>
              <Button href={courseHref} className="h-[52px] w-full font-bold">
                {text.complete.back}
              </Button>
            </div>
          ) : result.retryAfterSeconds === null ? (
            <div className={cardClass}>
              <div className="flex flex-col gap-2">
                <h2 className={headingClass}>{text.retry.title}</h2>
                <p className={bodyClass}>
                  {text.retry.text.replace("{pass}", pass)}
                </p>
              </div>
              <p className="text-sm font-medium">
                <span className="text-muted">{text.retry.attempts}: </span>
                {formatCount(locale, text.retry.left, result.attemptsLeft)}
              </p>
              <div className="flex flex-col gap-2.5">
                <Button href={retryHref} className="h-[52px] w-full font-bold">
                  {text.retry.again}
                </Button>
                <Button
                  href={courseHref}
                  variant="secondary"
                  className="h-[52px] w-full"
                >
                  {text.retry.rewatch}
                </Button>
              </div>
            </div>
          ) : (
            <Waiting
              locale={locale}
              text={text}
              wait={wait}
              result={result}
              startHref={startHref}
              courseHref={courseHref}
            />
          )}
        </aside>
      </div>
    </main>
  );
}
