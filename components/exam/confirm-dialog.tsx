"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { SheetHandle } from "@/components/ui/sheet";
import { useSheetDialog } from "@/hooks/use-sheet-dialog";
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
 * "Submit your exam?" Says how many questions are still empty. A centered
 * dialog from 768px up and a bottom sheet on phones (drag up for full height,
 * drag down or tap outside to keep answering). A modal <dialog>, so the
 * browser handles focus, Escape and the page behind.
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
  useSheetDialog(ref, { open, onClose: onKeep });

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
      className="sheet dialog-center mx-auto mt-auto mb-0 h-[40dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-[18px] border-t border-border bg-elevated p-0 text-foreground backdrop:bg-scrim md:m-auto md:h-fit md:w-[calc(100%-48px)] md:max-w-[440px] md:rounded-3xl md:border"
    >
      <div className="flex h-full flex-col md:h-auto">
        <SheetHandle className="md:hidden" />
        <div
          data-lenis-prevent
          data-sheet-scroll
          className="flex min-h-0 flex-1 flex-col gap-5 overscroll-contain px-6 pb-5 md:p-7 md:pb-5"
        >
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
        </div>
        <div className="flex flex-col gap-2.5 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end md:px-7 md:pb-7">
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
