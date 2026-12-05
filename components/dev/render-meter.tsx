"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * Dev-only render counter. Call useRenderCount("name") in any client component
 * and mount <RenderMeter /> once (it sits in the root layout): the meter lists
 * every counted component, counts its commits and flashes the row when it
 * renders again. A row disappears when its component unmounts. Does nothing
 * outside `next dev`.
 *
 * Components that share a name share a row. Press Reset, then interact.
 */
const enabled = process.env.NODE_ENV === "development";

type Counts = Record<string, number>;

const empty: Counts = {};
let counts: Counts = empty;
const mounted = new Map<string, number>();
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

function attach(name: string) {
  mounted.set(name, (mounted.get(name) ?? 0) + 1);
}

function detach(name: string) {
  const left = (mounted.get(name) ?? 1) - 1;
  if (left > 0) {
    mounted.set(name, left);
    return;
  }
  mounted.delete(name);
  counts = Object.fromEntries(
    Object.entries(counts).filter(([key]) => key !== name),
  );
  emit();
}

function reset() {
  counts = Object.fromEntries(Object.keys(counts).map((name) => [name, 0]));
  emit();
}

/** Counts one render commit of the calling component. */
export function useRenderCount(name: string) {
  useEffect(() => {
    if (!enabled) return;
    attach(name);
    return () => detach(name);
  }, [name]);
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
  const rows = Object.entries(snapshot);
  if (!enabled || rows.length === 0) return null;

  return (
    <aside
      aria-label="Render counts (dev)"
      className="fixed start-3 bottom-3 z-50 max-h-[60dvh] min-w-44 overflow-y-auto rounded-lg border border-border bg-elevated p-2 text-[13px] shadow-menu"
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
        {rows.map(([name, count]) => (
          <Row key={name} name={name} count={count} />
        ))}
      </ul>
    </aside>
  );
}
