"use client";

import { useRef, type ReactNode } from "react";
import { useSheetDialog } from "@/hooks/use-sheet-dialog";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  children: ReactNode;
};

/**
 * Bottom sheet, at every width. It opens 40% of the screen tall, grows to the
 * full screen when dragged up and closes when dragged down from 40% or when
 * the empty area behind it is tapped. There is no close button.
 * It is a modal <dialog>, so the browser handles focus, Escape and the page
 * behind. The drag lives in useSheetDialog, the motion in globals.css.
 */
export function Sheet({ open, onClose, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useSheetDialog(ref, { open, onClose, always: true });

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="sheet mx-auto mt-auto mb-0 h-[40dvh] max-h-none w-full max-w-[560px] overflow-hidden rounded-t-[18px] border-t border-border bg-background p-0 text-foreground"
    >
      <div className="flex h-full flex-col">
        <SheetHandle />
        <div
          data-lenis-prevent
          data-sheet-scroll
          className="min-h-0 flex-1 overscroll-contain px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
        >
          {children}
        </div>
      </div>
    </dialog>
  );
}

/** The grab bar on top of a sheet. A drag that starts on it always moves the sheet. */
export function SheetHandle({ className }: { className?: string }) {
  return (
    <div
      data-sheet-handle
      aria-hidden
      className={cn(
        "flex h-6 shrink-0 touch-none items-center justify-center",
        className,
      )}
    >
      <span className="h-1 w-9 rounded-full bg-muted/40" />
    </div>
  );
}
