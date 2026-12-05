"use client";

import { useRef, type ReactNode } from "react";
import { useSheetDialog } from "@/hooks/use-sheet-dialog";
import { cn } from "@/lib/cn";
import { SheetHandle } from "./sheet";

type Props = {
  open: boolean;
  onClose: () => void;
  /** id of the element that names the dialog. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/**
 * A modal that is a centered dialog from 768px up and a bottom sheet on
 * phones (opens 40% of the screen tall, drag up for full height, drag down or
 * tap outside to close). A modal <dialog>, so the browser handles focus,
 * Escape and the page behind. The drag lives in useSheetDialog, the motion in
 * globals.css. It is not a drawer: a drawer is always a side panel.
 */
export function ModalSheet({
  open,
  onClose,
  labelledBy,
  className,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useSheetDialog(ref, { open, onClose });

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "sheet dialog-center mx-auto mt-auto mb-0 h-[40dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-[18px] border-t border-border bg-elevated p-0 text-foreground md:m-auto md:h-fit md:w-[calc(100%-48px)] md:max-w-[440px] md:rounded-3xl md:border",
        className,
      )}
    >
      <div className="flex h-full flex-col md:h-auto">
        <SheetHandle className="md:hidden" />
        {children}
      </div>
    </dialog>
  );
}
