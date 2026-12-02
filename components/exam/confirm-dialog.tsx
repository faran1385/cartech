"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { formatCount, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { ExamContent } from "@/lib/i18n/server";
import { Emphasis } from "./emphasis";

type Props = {
  open: boolean;
  locale: Locale;
  text: ExamContent["take"];
  answered: number;
  total: number;
  onKeep: () => void;
  onConfirm: () => void;
};

/**
 * "Submit your exam?" A modal <dialog>, so the browser handles focus, Escape
 * and the page behind. Says how many questions are still empty.
 */
export function ConfirmDialog({
  open,
  locale,
  text,
  answered,
  total,
  onKeep,
  onConfirm,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    return () => dialog.close();
  }, [open]);

  const blank = total - answered;
  const summary = text.answeredOf
    .replace("{answered}", formatNumber(locale, answered))
    .replace("{total}", formatNumber(locale, total));

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onClose={onKeep}
      onClick={(event) => {
        if (event.target === event.currentTarget) onKeep();
      }}
      className="m-auto w-[calc(100%-48px)] max-w-[440px] rounded-3xl border border-border bg-elevated p-0 text-foreground backdrop:bg-scrim"
    >
      <div className="flex flex-col gap-5 p-6 md:p-7">
        <h2
          id="confirm-title"
          className="text-[22px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]"
        >
          {text.dialog.title}
        </h2>
        <div className="flex flex-col gap-2 leading-[1.5] text-muted rtl:leading-[1.9]">
          <p>
            <Emphasis template={text.dialog.answered} token="{summary}">
              {summary}
            </Emphasis>
          </p>
          {blank > 0 && <p>{formatCount(locale, text.dialog.blank, blank)}</p>}
          <p>{text.dialog.final}</p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onKeep}
            className="h-[52px] w-full px-5 sm:w-auto"
          >
            {text.dialog.keep}
          </Button>
          <Button
            onClick={onConfirm}
            className="h-[52px] w-full px-6 font-bold sm:w-auto"
          >
            {text.dialog.confirm}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
