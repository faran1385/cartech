"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import {
  examHref,
  examParams,
  scenarioAfter,
  type ExamCarry,
} from "@/lib/exam/href";
import {
  saveAttempt,
  saveResult,
  useSavedAttempt,
  type SavedAttempt,
} from "@/lib/exam/saved";
import type { Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";
import { startAttempt, submitAttempt } from "@/services/exam";
import type { ExamAnswers } from "@/types/exam";
import { ExamTaking } from "./exam-taking";
import { useSecondsLeft } from "./use-seconds-left";

type Props = {
  locale: Locale;
  slug: string;
  exam: string;
  title: string;
  courseTitle: string;
  carry: ExamCarry;
  text: ExamContent["take"];
};

/**
 * Gets an attempt (the one already running in this tab, or a new one), keeps
 * the answers and the clock, and hands in when asked or when time is up.
 */
export function ExamRunner({
  locale,
  slug,
  exam,
  title,
  courseTitle,
  carry,
  text,
}: Props) {
  const router = useRouter();
  const saved = useSavedAttempt(slug, exam);
  const [started, setStarted] = useState<SavedAttempt | null>(null);
  const [tries, setTries] = useState(0);
  const [startFailed, setStartFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const sent = useRef(false);

  const session = started ?? saved ?? null;
  const params = examParams(locale, carry);
  const introHref = examHref(locale, slug, exam, "intro", carry);
  const paramsKey = JSON.stringify(params);

  // Nothing running in this tab: ask for the next attempt.
  const needsStart = saved === null && started === null;
  useEffect(() => {
    if (!needsStart) return;
    const controller = new AbortController();
    startAttempt(slug, exam, JSON.parse(paramsKey), controller.signal)
      .then((attempt) => {
        const next: SavedAttempt = {
          attempt,
          deadline: Date.now() + attempt.secondsLeft * 1000,
          answers: {},
          current: 0,
        };
        saveAttempt(slug, exam, next);
        setStarted(next);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // Locked, passed or not found: the intro page says why.
        if (
          error instanceof ApiError &&
          (error.status === 409 || error.status === 404 || error.status === 403)
        ) {
          router.replace(introHref);
          return;
        }
        setStartFailed(true);
      });
    return () => controller.abort();
  }, [needsStart, slug, exam, paramsKey, tries, router, introHref]);

  const secondsLeft =
    useSecondsLeft(session?.deadline ?? null) ??
    session?.attempt.secondsLeft ??
    0;

  function update(patch: Partial<Pick<SavedAttempt, "answers" | "current">>) {
    if (!session) return;
    const next = { ...session, ...patch };
    saveAttempt(slug, exam, next);
    setStarted(next);
  }

  function onAnswer(questionId: string, optionIds: string[]) {
    if (!session) return;
    const answers: ExamAnswers = { ...session.answers };
    if (optionIds.length) answers[questionId] = optionIds;
    else delete answers[questionId];
    update({ answers });
  }

  async function submit() {
    if (!session || sent.current) return;
    sent.current = true;
    setSubmitting(true);
    setFailed(false);
    try {
      const result = await submitAttempt(
        slug,
        exam,
        session.attempt.id,
        session.answers,
        params,
      );
      saveResult(slug, exam, result);
      saveAttempt(slug, exam, null);
      router.replace(
        examHref(locale, slug, exam, "result", {
          demo: carry.demo,
          scenario: scenarioAfter(result.attemptNumber, result.passed),
        }),
      );
    } catch {
      // Stays on the exam with the answers; the next press tries again.
      sent.current = false;
      setSubmitting(false);
      setFailed(true);
    }
  }

  const timeUp = !!session && secondsLeft === 0;
  useEffect(() => {
    if (!timeUp) return;
    // Deferred a tick: handing in sets state, which an effect should not do.
    const timer = window.setTimeout(() => void submit(), 0);
    return () => window.clearTimeout(timer);
    // submit reads the latest answers; it runs once, when the time is up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp]);

  if (startFailed) {
    return (
      <main className="mx-auto flex max-w-[560px] flex-col gap-5 px-6 py-16">
        <Alert>{text.startFailed}</Alert>
        <div className="flex flex-wrap gap-2.5">
          <Button
            onClick={() => {
              setStartFailed(false);
              setTries((count) => count + 1);
            }}
            className="h-[52px] px-6 font-bold"
          >
            {text.retry}
          </Button>
          <Button
            href={introHref}
            variant="secondary"
            className="h-[52px] px-5"
          >
            {text.backToExam}
          </Button>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main
        aria-busy="true"
        className="mx-auto flex max-w-[760px] flex-col gap-4 px-6 py-16"
      >
        <p role="status" className="sr-only">
          {text.preparing}
        </p>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </main>
    );
  }

  return (
    <ExamTaking
      locale={locale}
      text={text}
      title={title}
      courseTitle={courseTitle}
      attempt={session.attempt}
      answers={session.answers}
      current={session.current}
      secondsLeft={secondsLeft}
      submitting={submitting}
      failed={failed}
      onAnswer={onAnswer}
      onGo={(index) => update({ current: index })}
      onSubmit={() => void submit()}
    />
  );
}
