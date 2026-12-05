"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * Dev-only render counter. Drop <RenderProbe name="..." /> into any client
 * component and <RenderMeter /> anywhere on the page: the meter lists every
 * probe, counts its commits and flashes the row when it renders again.
 * Does nothing outside `next dev`.
 *
 * Dev StrictMode commits a mount twice, so rows start at 1 or 2. Press Reset,
 * then interact: from there the numbers are real.
 */
const enabled = process.env.NODE_ENV === "development";

type Counts = Record<string, number>;

const empty: Counts = {};
let counts: Counts = empty;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function bump(name: string) {
  counts = { ...counts, [name]: (counts[name] ?? 0) + 1 };
  emit();
}

function reset() {
  counts = Object.fromEntries(Object.keys(counts).map((name) => [name, 0]));
  emit();
}

/** Counts one render commit of the calling component. */
export function useRenderCount(name: string) {
  // No dependency list on purpose: it runs after every commit.
  useEffect(() => {
    if (enabled) bump(name);
  });
}

/** Renders nothing. It re-renders exactly when its parent does. */
export function RenderProbe({ name }: { name: string }) {
  useRenderCount(name);
  return null;
}

function Row({ name, count }: { name: string; count: number }) {
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (count === 0) return;
    ref.current?.animate(
      [
        { backgroundColor: "rgba(52, 120, 246, 0.4)" },
        { backgroundColor: "rgba(52, 120, 246, 0)" },
      ],
      { duration: 700, easing: "ease-out" },
    );
  }, [count]);

  return (
    <li
      ref={ref}
      className="flex items-center justify-between gap-6 rounded-md px-2 py-1"
    >
      <span>{name}</span>
      <span className="tabular font-bold">{count}</span>
    </li>
  );
}

export function RenderMeter() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => counts,
    () => empty,
  );
  if (!enabled) return null;

  return (
    <aside
      aria-label="Render counts (dev)"
      className="fixed start-3 bottom-3 z-50 min-w-44 rounded-lg border border-border bg-elevated p-2 text-[13px] shadow-menu"
    >
      <div className="flex items-center justify-between px-2 pb-1">
        <span className="font-bold text-muted">Renders</span>
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer text-brand-action"
        >
          Reset
        </button>
      </div>
      <ul>
        {Object.entries(snapshot).map(([name, count]) => (
          <Row key={name} name={name} count={count} />
        ))}
      </ul>
    </aside>
  );
}
