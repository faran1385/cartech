"use client";

import { Maximize2, X } from "lucide-react";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { iconButtonClass } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import { setMiniPlace } from "@/lib/player/stage";
import { useMiniPlayerStore, type Corner } from "@/stores/mini-player";

/** Movement before a press on the bar counts as dragging. */
const SLACK = 6;

const sides: Record<Corner["side"], string> = {
  start: "start-3 md:start-6",
  end: "end-3 md:end-6",
};

// The bottom corners stay clear of a page's own bottom bar (use-bottom-bar.ts).
const edges: Record<Corner["edge"], string> = {
  top: "top-[calc(var(--header-height)+12px)]",
  bottom:
    "bottom-[calc(var(--bottom-bar,0px)+max(12px,env(safe-area-inset-bottom)))] md:bottom-[calc(var(--bottom-bar,0px)+24px)]",
};

/**
 * The small player that floats over other pages. The video is moved into it
 * (see lib/player/stage.ts). Drag its bar to another corner.
 */
export function MiniPlayer() {
  const session = useMiniPlayerStore((state) => state.session);
  const docked = useMiniPlayerStore((state) => state.docked);
  const corner = useMiniPlayerStore((state) => state.corner);
  /** How far it has been dragged; null while it rests in its corner. */
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [from, setFrom] = useState<{ x: number; y: number } | null>(null);
  const shown = !!session && !docked;
  const text = session?.player.text;

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if ((event.target as Element).closest("a, button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFrom({ x: event.clientX, y: event.clientY });
  }

  function onPointerMove(event: PointerEvent) {
    if (!from) return;
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    if (drag || Math.hypot(x, y) > SLACK) setDrag({ x, y });
  }

  function drop(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.parentElement?.getBoundingClientRect();
    if (drag && box) {
      const left = box.left + box.width / 2 < window.innerWidth / 2;
      const rtl = document.documentElement.dir === "rtl";
      useMiniPlayerStore.getState().move({
        side: left !== rtl ? "start" : "end",
        edge:
          box.top + box.height / 2 < window.innerHeight / 2 ? "top" : "bottom",
      });
    }
    cancel();
  }

  function cancel() {
    setFrom(null);
    setDrag(null);
  }

  return (
    <aside
      aria-label={text?.miniplayer}
      hidden={!shown}
      style={drag ? { translate: `${drag.x}px ${drag.y}px` } : undefined}
      className={cn(
        "fixed z-40 w-[min(300px,calc(100vw-24px))] overflow-hidden rounded-xl border border-border bg-background leading-[normal] shadow-menu md:w-[400px]",
        sides[corner.side],
        edges[corner.edge],
      )}
    >
      <div ref={setMiniPlace} className="aspect-video bg-screen" />
      {session && text && (
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={drop}
          onPointerCancel={cancel}
          className={cn(
            "flex touch-none items-center gap-1 py-1 ps-3.5 pe-1 select-none",
            drag ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold">{session.title}</p>
            <p className="truncate text-xs text-muted">{session.course}</p>
          </div>
          <Link
            href={session.href}
            aria-label={text.expand}
            title={text.expand}
            className={iconButtonClass}
          >
            <Maximize2 className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </Link>
          <button
            type="button"
            aria-label={text.closeMiniplayer}
            title={text.closeMiniplayer}
            onClick={() => useMiniPlayerStore.getState().close()}
            className={cn(iconButtonClass, "cursor-pointer")}
          >
            <X className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
    </aside>
  );
}
