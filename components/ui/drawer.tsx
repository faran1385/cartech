"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { iconButtonClass } from "./icon-button";

type DrawerProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * A panel that slides in from the inline end (right in LTR, left in RTL) at
 * every width, phones included. It closes with the close button, Escape or a
 * tap on the empty area behind it.
 * Built on <dialog>.showModal(), so the browser handles the focus trap, Escape,
 * the inert page behind and returning focus on close. The motion is in
 * globals.css.
 */
export function Drawer({
  open,
  onClose,
  label,
  id,
  className,
  children,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    // Cleanup also runs when Next keeps a previous page alive but hidden, so a
    // modal can never stay open (and block the page) out of sight.
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      id={id}
      aria-label={label}
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "sheet drawer my-0 me-0 ms-auto h-dvh max-h-none w-[min(86vw,340px)] max-w-none overflow-hidden rounded-s-xl border-s border-border bg-background p-0 text-foreground",
        className,
      )}
    >
      <div className="flex h-full flex-col">{children}</div>
    </dialog>
  );
}

type HeaderProps = {
  title: string;
  closeLabel: string;
  onClose: () => void;
};

export function DrawerHeader({ title, closeLabel, onClose }: HeaderProps) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 border-b border-border py-1.5 ps-6 pe-3.5">
      <h2 className="text-lg font-bold">{title}</h2>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className={iconButtonClass}
      >
        <X className="size-[22px]" strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}

/** The scrolling middle part. */
export function DrawerBody({ children }: { children: ReactNode }) {
  return (
    // data-lenis-prevent: scrolls natively while the page's smooth scroll is stopped.
    <div
      data-lenis-prevent
      data-sheet-scroll
      className="min-h-0 flex-1 overscroll-contain px-3 py-3"
    >
      {children}
    </div>
  );
}

/** Pinned to the bottom, clear of the phone's home indicator. */
export function DrawerFooter({ children }: { children: ReactNode }) {
  return (
    <div className="border-t border-border px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}
