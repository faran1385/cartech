"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError } from "@/lib/api";

/**
 * One request at a time, with its pending state. A failure is kept as the
 * server's error code, or "network" when there was no answer.
 *
 * `run` and `clear` are the same functions on every render, so they can be
 * handed to parts that should not re-render when this does.
 */
export function useSubmit() {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const run = useCallback(async (task: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setFailure(null);
    try {
      await task();
    } catch (error) {
      setFailure(
        error instanceof ApiError && error.status ? error.message : "network",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }, []);

  const clear = useCallback(() => setFailure(null), []);

  return { pending, failure, clear, run };
}
