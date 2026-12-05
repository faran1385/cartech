"use client";

import { X } from "lucide-react";
import { createContext, useContext, useRef, type ReactNode } from "react";
import { useSheetDialog } from "@/hooks/use-sheet-dialog";
import { cn } from "@/lib/cn";
import { iconButtonClass } from "./icon-button";
import { SheetHandle } from "./sheet";

/** True when the drawer is a side panel at every width (no sheet on phones). */
const SideContext = createContext(false);

type DrawerProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  id?: string;
  className?: string;
  /**
   * What it is on phones: "sheet" (default) is the draggable bottom sheet,
   * "side" is the same side panel as from 768px up.
   */
  phone?: "sheet" | "side";
  children: ReactNode;
};

/**
 * From 768px up: a panel that slides in from the inline end (right in LTR,
 * left in RTL). On phones: by default a bottom sheet that opens 40% of the
 * screen tall, grows to full height when dragged up and closes when dragged
 * down from 40% or when the empty area behind it is tapped (no close button).
 * With phone="side" the side panel is used on phones too, with its close button.
 * Built on <dialog>.showModal(), so the browser handles the focus trap, Escape,
 * the inert page behind and returning focus on close. The drag lives in
 * useSheetDialog, the motion in globals.css.
 */
export function Drawer({
  open,
  onClose,
  label,
  id,
  className,
  phone = "sheet",
  children,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const side = phone === "side";
  useSheetDialog(ref, { open, onClose, side });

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
        side
          ? "sheet drawer-side my-0 me-0 ms-auto h-dvh max-h-none w-[min(86vw,340px)] max-w-none overflow-hidden rounded-s-xl border-s border-border bg-background p-0 text-foreground"
          : "sheet drawer mx-0 mt-auto mb-0 h-[40dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-[18px] border-t border-border bg-background p-0 text-foreground md:my-0 md:me-0 md:ms-auto md:h-dvh md:w-[min(86vw,340px)] md:rounded-t-none md:rounded-s-xl md:border-t-0 md:border-s",
        className,
      )}
    >
      <SideContext.Provider value={side}>
        <div className="flex h-full flex-col">
          {!side && <SheetHandle className="md:hidden" />}
          {children}
        </div>
      </SideContext.Provider>
    </dialog>
  );
}

type HeaderProps = {
  title: string;
  closeLabel: string;
  onClose: () => void;
};

export function DrawerHeader({ title, closeLabel, onClose }: HeaderProps) {
  const side = useContext(SideContext);
  return (
    <div
      className={cn(
        "flex min-h-14 items-center justify-between gap-4 border-b border-border py-1.5 ps-6",
        side ? "pe-3.5" : "pe-6 md:pe-3.5",
      )}
    >
      <h2 className="text-lg font-bold">{title}</h2>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        // A bottom sheet closes by dragging down or tapping outside; the side panel has the button.
        className={cn(iconButtonClass, !side && "max-md:hidden")}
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
