"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Share of the screen a sheet covers when it opens. */
const HALF = 0.4;
/** Release speed (px per ms) that counts as a flick. */
const FLICK = 0.4;
/** How far past a snap point a drag has to go to move on to the next one. */
const SNAP_DISTANCE = 48;
/** Movement before a touch is treated as a drag and not a tap. */
const START_DISTANCE = 6;
const PHONE = "(max-width: 767px)";

type Options = {
  open: boolean;
  onClose: () => void;
  /** Sheet at every width. Without it the dialog is a sheet on phones only. */
  always?: boolean;
  /** Never a sheet: no drag, no snap points. For a side drawer on phones too. */
  side?: boolean;
};

function resetSheet(dialog: HTMLDialogElement, sheet: boolean) {
  dialog.style.removeProperty("height");
  dialog.style.removeProperty("translate");
  dialog.style.removeProperty("transition");
  if (sheet) dialog.dataset.snap = "half";
  else delete dialog.dataset.snap;
}

/**
 * Opens and closes a modal <dialog> and, where it is a bottom sheet, makes it
 * draggable like an Android one:
 * - it opens 40% of the screen tall;
 * - dragging up grows it to the full screen, dragging down from there returns
 *   it to 40%;
 * - dragging down from 40% closes it (so does a long pull from full height).
 * The sheet is anchored to the bottom, so growing it changes its height and
 * its footer stays in view. Only the full sheet scrolls its [data-sheet-scroll]
 * part; at 40% a drag on that part moves the sheet instead. The slide in and
 * out is CSS (.sheet in globals.css).
 */
export function useSheetDialog(
  ref: RefObject<HTMLDialogElement | null>,
  { open, onClose, always = false, side = false }: Options,
) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      resetSheet(
        dialog,
        !side && (always || window.matchMedia(PHONE).matches),
      );
      dialog.showModal();
    }
    // Cleanup also runs when Next keeps a previous page alive but hidden, so a
    // modal can never stay open (and block the page) out of sight.
    return () => dialog.close();
  }, [ref, open, always, side]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const phone = window.matchMedia(PHONE);
    const isSheet = () => !side && (always || phone.matches);

    let snap: "half" | "full" = "half";
    let touchY = 0;
    let startHeight = 0;
    let shown = 0; // visible height of the sheet, in px
    let lastY = 0;
    let lastTime = 0;
    let speed = 0; // px per ms, positive is downwards
    let dragging = false;
    let ignored = false;
    let scroller: HTMLElement | null = null;

    const sizes = () => ({
      full: window.innerHeight,
      half: Math.round(window.innerHeight * HALF),
    });

    /** What is on screen now, also while it is still moving. */
    const visible = () => window.innerHeight - dialog.getBoundingClientRect().top;

    /** Shows `next` px of the sheet: between 40% and full it grows, below 40% it slides down. */
    const show = (next: number, animate: boolean) => {
      const { full, half } = sizes();
      shown = Math.min(next, full);
      dialog.style.transition = animate ? "" : "none";
      dialog.style.height = `${Math.min(Math.max(shown, half), full)}px`;
      dialog.style.translate = shown < half ? `0 ${half - shown}px` : "0 0";
    };

    const snapTo = (to: "half" | "full") => {
      snap = to;
      dialog.dataset.snap = to;
      const { full, half } = sizes();
      show(to === "full" ? full : half, true);
    };

    const dismiss = () => {
      dialog.style.transition = "";
      dialog.style.translate = "0 100%";
      closeRef.current();
    };

    const onStart = (event: TouchEvent) => {
      dragging = false;
      ignored = !isSheet() || !dialog.open;
      if (ignored) return;
      const touch = event.touches[0];
      touchY = lastY = touch.clientY;
      lastTime = event.timeStamp;
      speed = 0;
      scroller = (event.target as Element).closest<HTMLElement>(
        "[data-sheet-scroll]",
      );
      snap = dialog.dataset.snap === "full" ? "full" : "half";
    };

    const onMove = (event: TouchEvent) => {
      if (ignored) return;
      const y = event.touches[0].clientY;

      if (!dragging) {
        const dy = y - touchY;
        if (Math.abs(dy) < START_DISTANCE) return;
        // The full sheet lets its content scroll, until that is at the top and pulled down.
        const scrolling =
          snap === "full" && scroller && !(scroller.scrollTop <= 0 && dy > 0);
        if (scrolling) {
          ignored = true;
          return;
        }
        dragging = true;
        touchY = y;
        startHeight = visible();
      }

      event.preventDefault();
      show(startHeight - (y - touchY), false);

      const elapsed = event.timeStamp - lastTime;
      if (elapsed > 0) speed = 0.8 * speed + 0.2 * ((y - lastY) / elapsed);
      lastY = y;
      lastTime = event.timeStamp;
    };

    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      const { full, half } = sizes();

      if (snap === "half") {
        if (speed < -FLICK || shown > half + SNAP_DISTANCE) return snapTo("full");
        if (speed > FLICK || shown < half - SNAP_DISTANCE) return dismiss();
        return snapTo("half");
      }
      // From full height it goes down to 40%; only a long pull to the bottom closes it.
      if (shown < half * 0.5) return dismiss();
      if (speed > FLICK || shown < full - 64) return snapTo("half");
      snapTo("full");
    };

    const onLayout = () => {
      if (!dialog.open) return;
      if (!isSheet()) return resetSheet(dialog, false);
      if (!dialog.dataset.snap) dialog.dataset.snap = "half";
      if (dialog.style.height) {
        const { full, half } = sizes();
        show(dialog.dataset.snap === "full" ? full : half, false);
      }
    };

    dialog.addEventListener("touchstart", onStart, { passive: true });
    // Not passive: a drag has to stop the browser from also scrolling.
    dialog.addEventListener("touchmove", onMove, { passive: false });
    dialog.addEventListener("touchend", onEnd);
    dialog.addEventListener("touchcancel", onEnd);
    phone.addEventListener("change", onLayout);
    window.addEventListener("resize", onLayout);
    return () => {
      dialog.removeEventListener("touchstart", onStart);
      dialog.removeEventListener("touchmove", onMove);
      dialog.removeEventListener("touchend", onEnd);
      dialog.removeEventListener("touchcancel", onEnd);
      phone.removeEventListener("change", onLayout);
      window.removeEventListener("resize", onLayout);
    };
  }, [ref, always, side]);
}
