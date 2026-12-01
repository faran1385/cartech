"use client";

import { Maximize2, X } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { iconButtonClass } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import { setMiniPlace } from "@/lib/player/stage";
import {
  coastTo,
  releaseVelocity,
  springHome,
  type Motion,
  type Vec,
} from "@/lib/player/spring";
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

const ZERO: Vec = { x: 0, y: 0 };

/** Where the miniplayer was let go, and how fast it was moving. */
type Release = { left: number; top: number; velocity: Vec };

/**
 * The small player that floats over other pages. The video is moved into it
 * (see lib/player/stage.ts). Drag its bar to another corner: it goes where a
 * throw would carry it, then a spring settles it there.
 */
export function MiniPlayer() {
  const session = useMiniPlayerStore((state) => state.session);
  const docked = useMiniPlayerStore((state) => state.docked);
  const corner = useMiniPlayerStore((state) => state.corner);
  const box = useRef<HTMLElement>(null);
  /** How far it has been dragged; null while it rests in its corner. */
  const [drag, setDrag] = useState<Vec | null>(null);
  const [from, setFrom] = useState<Vec | null>(null);
  /** Where the drag began, when that was not a corner: a catch in mid-air. */
  const origin = useRef<Vec>(ZERO);
  /** The pointer's recent places, to tell how fast it was going when let go. */
  const trail = useRef<{ t: number; x: number; y: number }[]>([]);
  const motion = useRef<Motion | null>(null);
  const release = useRef<Release | null>(null);
  /** Counts drops, so the settling starts once the new corner is in place. */
  const [drops, setDrops] = useState(0);
  const shown = !!session && !docked;
  const text = session?.player.text;

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if ((event.target as Element).closest("a, button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // Pressing while it is still settling catches it where it is.
    const caught = motion.current?.stop() ?? null;
    motion.current = null;
    origin.current = caught ?? ZERO;
    if (caught) setDrag(caught);
    trail.current = [
      { t: event.timeStamp, x: event.clientX, y: event.clientY },
    ];
    setFrom({ x: event.clientX, y: event.clientY });
  }

  function onPointerMove(event: PointerEvent) {
    if (!from) return;
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    trail.current = [
      ...trail.current.filter((point) => event.timeStamp - point.t < 100),
      { t: event.timeStamp, x: event.clientX, y: event.clientY },
    ];
    if (drag || Math.hypot(x, y) > SLACK) {
      setDrag({ x: origin.current.x + x, y: origin.current.y + y });
    }
  }

  function drop(event: PointerEvent<HTMLDivElement>) {
    const rect = box.current?.getBoundingClientRect();
    if (drag && rect) {
      const velocity = releaseVelocity(trail.current, event.timeStamp);
      // The corner is picked from where the throw would end up, not where the
      // pointer stopped, so a flick toward a corner is enough.
      const reach = coastTo(
        { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
        velocity,
      );
      const left = reach.x < window.innerWidth / 2;
      const rtl = document.documentElement.dir === "rtl";
      release.current = { left: rect.left, top: rect.top, velocity };
      useMiniPlayerStore.getState().move({
        side: left !== rtl ? "start" : "end",
        edge: reach.y < window.innerHeight / 2 ? "top" : "bottom",
      });
      setDrops((count) => count + 1);
    }
    cancel();
  }

  function cancel() {
    setFrom(null);
    setDrag(null);
  }

  // The corner is in place and the drag offset gone: start from where it was
  // let go and spring to where it now rests.
  useLayoutEffect(() => {
    const element = box.current;
    const thrown = release.current;
    if (!element || !thrown) return;
    release.current = null;
    const rest = element.getBoundingClientRect();
    const start = { x: thrown.left - rest.left, y: thrown.top - rest.top };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || Math.hypot(start.x, start.y) < 0.5) {
      element.style.translate = "";
      return;
    }
    element.style.translate = `${start.x}px ${start.y}px`;
    motion.current = springHome(
      start,
      thrown.velocity,
      (offset) => {
        element.style.translate = `${offset.x}px ${offset.y}px`;
      },
      () => {
        element.style.translate = "";
        motion.current = null;
      },
    );
  }, [drops]);

  useEffect(() => () => void motion.current?.stop(), []);

  return (
    <aside
      ref={box}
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
