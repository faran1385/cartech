"use client";

import { useRef, useState } from "react";
import { ApiError } from "@/lib/api";

/**
 * One request at a time, with its pending state. A failure is kept as the
 * server's error code, or "network" when there was no answer.
 */
export function useSubmit() {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function run(task: () => Promise<void>) {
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
  }

  return { pending, failure, clear: () => setFailure(null), run };
}
