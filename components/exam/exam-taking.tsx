"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatClock, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";
import type { ExamAnswers, ExamAttempt } from "@/types/exam";
import { ConfirmDialog } from "./confirm-dialog";
import { Emphasis } from "./emphasis";
import { ExamTimer, LOW_SECONDS } from "./exam-timer";
import { QuestionButton } from "./question-button";

type Props = {
  locale: Locale;
  text: ExamContent["take"];
  title: string;
  courseTitle: string;
  attempt: ExamAttempt;
  answers: ExamAnswers;
  current: number;
  secondsLeft: number;
  submitting: boolean;
  /** Set when the last hand-in did not go through. */
  failed: boolean;
  onAnswer: (questionId: string, optionIds: string[]) => void;
  onGo: (index: number) => void;
  onSubmit: () => void;
};

/** The exam as it is taken: one question at a time, with quick access to all. */
export function ExamTaking({
  locale,
  text,
  title,
  courseTitle,
  attempt,
  answers,
  current,
  secondsLeft,
  submitting,
  failed,
  onAnswer,
  onGo,
  onSubmit,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const strip = useRef<HTMLElement>(null);
  const moved = useRef(false);

  const { questions } = attempt;
  const total = questions.length;
  const question = questions[current];
  const given = answers[question.id] ?? [];
  const answered = questions.filter(({ id }) => answers[id]?.length).length;
  const timeUp = secondsLeft === 0;
  const locked = submitting || timeUp;
  const last = current === total - 1;
  const num = (value: number) => formatNumber(locale, value);

  // A new question: the heading takes focus so a screen reader reads it, and
  // the phone's strip keeps the current number in view.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    moved.current = true;
    strip.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [current]);

  // Said once as time runs short, not every second.
  const announce =
    secondsLeft === LOW_SECONDS || secondsLeft === 60
      ? text.timerLabel.replace("{time}", formatClock(locale, secondsLeft))
      : "";

  function pick(optionId: string) {
    if (locked) return;
    if (!question.multiple) return onAnswer(question.id, [optionId]);
    const chosen = given.includes(optionId)
      ? given.filter((id) => id !== optionId)
      : [...given, optionId];
    // In the order shown, whatever order they were picked in.
    onAnswer(
      question.id,
      question.options.map(({ id }) => id).filter((id) => chosen.includes(id)),
    );
  }

  const buttons = (small?: boolean) =>
    questions.map((entry, index) => {
      const done = !!answers[entry.id]?.length;
      const state =
        index === current
          ? text.state.current
          : done
            ? text.state.answered
            : text.state.unanswered;
      return (
        <QuestionButton
          key={entry.id}
          small={small}
          number={num(index + 1)}
          label={text.questionLabel
            .replace("{number}", num(index + 1))
            .replace("{state}", state)}
          answered={done}
          current={index === current}
          onGo={() => onGo(index)}
        />
      );
    });

  const progress = text.answeredOf
    .replace("{answered}", num(answered))
    .replace("{total}", num(total));

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:min-h-[72px] lg:px-8">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[17px] font-bold ltr:tracking-[-0.01em]">
              {title}
            </span>
            <span className="hidden truncate text-sm text-muted lg:block">
              {courseTitle}
            </span>
          </div>
          <div className="ms-auto flex flex-none items-center gap-3">
            <ExamTimer locale={locale} seconds={secondsLeft} text={text} />
            <Button
              variant="secondary"
              disabled={submitting}
              onClick={() => setConfirming(true)}
              className="h-10 px-4 text-[15px] lg:hidden"
            >
              {text.submitShort}
            </Button>
          </div>
        </div>
        <nav
          ref={strip}
          aria-label={text.navLabel}
          className="flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:hidden"
        >
          {buttons(true)}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 pt-5 pb-6 sm:px-6 lg:px-8 lg:pt-10 lg:pb-24">
        <div className="grid items-start lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-x-[72px]">
          <section
            aria-label={text.navLabel}
            className="flex min-w-0 max-w-[760px] flex-col max-md:min-h-[calc(100dvh-190px)]"
          >
            <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[15px] text-muted">
                <Emphasis
                  template={text.question.replace("{total}", num(total))}
                  token="{number}"
                >
                  {num(current + 1)}
                </Emphasis>
              </span>
              <span className="inline-flex h-7 items-center rounded-full border border-border px-3 text-[13px] font-medium whitespace-nowrap">
                {question.multiple ? text.typeMany : text.typeOne}
              </span>
              {given.length > 0 && !locked && (
                <button
                  type="button"
                  onClick={() => onAnswer(question.id, [])}
                  className="ms-auto h-11 cursor-pointer rounded-md px-3 text-[15px] font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
                >
                  {text.clear}
                </button>
              )}
            </div>

            <h1
              id="question-title"
              ref={heading}
              tabIndex={-1}
              className="mt-3 text-[22px] leading-[1.25] font-bold outline-none ltr:tracking-[-0.02em] rtl:leading-[1.6] md:text-[clamp(22px,2.4vw,30px)]"
            >
              {question.text}
            </h1>

            <fieldset
              key={question.id}
              aria-labelledby="question-title"
              disabled={locked}
              className="mt-6 flex min-w-0 flex-col gap-3 border-0 p-0 md:mt-8"
            >
              {question.options.map((option) => {
                const checked = given.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className={cn(
                      "group relative flex min-h-16 cursor-pointer items-center gap-4 rounded-[16px] border border-border bg-background px-4 py-3 text-base leading-[1.4] transition-colors rtl:leading-[1.7] md:px-5 md:text-[17px]",
                      "hover:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand",
                      "has-checked:border-brand-action has-checked:bg-brand-tint has-checked:shadow-[inset_0_0_0_1px_var(--brand-action)]",
                      locked && "cursor-default",
                    )}
                  >
                    <input
                      type={question.multiple ? "checkbox" : "radio"}
                      name={question.id}
                      checked={checked}
                      onChange={() => pick(option.id)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "relative flex size-6 flex-none items-center justify-center border-[1.5px] border-muted/60 text-on-brand transition-colors",
                        "peer-checked:border-brand-action peer-checked:bg-brand-action",
                        question.multiple ? "rounded-[7px]" : "rounded-full",
                      )}
                    >
                      {question.multiple ? (
                        <Check
                          className="size-[15px] scale-50 opacity-0 transition-[opacity,scale] duration-200 group-has-checked:scale-100 group-has-checked:opacity-100"
                          strokeWidth={3}
                        />
                      ) : (
                        <i className="size-2 scale-50 rounded-full bg-on-brand opacity-0 transition-[opacity,scale] duration-200 group-has-checked:scale-100 group-has-checked:opacity-100" />
                      )}
                    </span>
                    <span>{option.text}</span>
                  </label>
                );
              })}
            </fieldset>

            {(failed || timeUp) && (
              <div className="mt-6">
                <Alert>{failed ? text.submitFailed : text.timeUp}</Alert>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 max-md:sticky max-md:bottom-0 max-md:-mx-4 max-md:mt-auto max-md:border-t max-md:border-border max-md:bg-background max-md:px-4 max-md:py-3 sm:max-md:-mx-6 sm:max-md:px-6">
              <Button
                variant="secondary"
                disabled={current === 0}
                onClick={() => onGo(current - 1)}
                className="h-[52px] px-5"
              >
                <ChevronLeft
                  className="size-[18px] rtl:-scale-x-100"
                  strokeWidth={1.75}
                  aria-hidden
                />
                {text.previous}
              </Button>
              {last ? (
                <Button
                  disabled={submitting}
                  onClick={() => setConfirming(true)}
                  className="h-[52px] px-6 font-bold max-md:flex-1"
                >
                  {submitting ? text.submitting : text.submit}
                </Button>
              ) : (
                <Button
                  onClick={() => onGo(current + 1)}
                  className="h-[52px] px-6 font-bold max-md:flex-1"
                >
                  {text.next}
                  <ChevronRight
                    className="size-[18px] rtl:-scale-x-100"
                    strokeWidth={2}
                    aria-hidden
                  />
                </Button>
              )}
            </div>
          </section>

          <aside
            aria-label={text.navLabel}
            className="sticky top-24 hidden lg:block"
          >
            <div className="flex flex-col gap-5 rounded-3xl border border-border bg-background p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h2 className="text-lg font-bold">{text.asideTitle}</h2>
                <span className="text-sm text-muted">
                  <strong className="font-bold text-foreground">
                    {progress}
                  </strong>{" "}
                  {text.answered}
                </span>
              </div>
              <div className="flex h-1.5 gap-[3px]" aria-hidden>
                {questions.map((entry) => (
                  <i
                    key={entry.id}
                    className={cn(
                      "flex-1 rounded-[3px] bg-border",
                      answers[entry.id]?.length && "bg-brand-action",
                    )}
                  />
                ))}
              </div>
              <div className="grid grid-cols-7 justify-items-center gap-y-2.5">
                {buttons()}
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                {[
                  [text.legend.answered, "border-transparent bg-brand-tint"],
                  [text.legend.unanswered, "border-border bg-background"],
                  [text.legend.current, "border-2 border-brand-action"],
                ].map(([label, swatch]) => (
                  <li key={label} className="flex items-center gap-2">
                    <i className={cn("size-4 rounded-[5px] border", swatch)} />
                    {label}
                  </li>
                ))}
              </ul>
              <Button
                variant="secondary"
                disabled={submitting}
                onClick={() => setConfirming(true)}
                className="h-[52px] w-full"
              >
                {submitting ? text.submitting : text.submit}
              </Button>
            </div>
          </aside>
        </div>
      </main>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <ConfirmDialog
        open={confirming}
        locale={locale}
        text={text}
        answered={answered}
        total={total}
        onKeep={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onSubmit();
        }}
      />
    </>
  );
}
