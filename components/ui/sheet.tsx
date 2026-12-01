"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  children: ReactNode;
};

/**
 * Panel that slides up from the bottom of a phone screen. Like the drawer, it
 * is a modal <dialog>, so the browser handles focus, Escape and the page
 * behind. Motion lives in globals.css.
 */
export function Sheet({ open, onClose, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="sheet mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-[560px] overflow-hidden rounded-t-3xl border-t border-border bg-background p-0 text-foreground"
    >
      <div
        data-lenis-prevent
        className="max-h-[85dvh] overflow-y-auto overscroll-contain px-6 pt-2 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
      >
        {children}
      </div>
    </dialog>
  );
}
