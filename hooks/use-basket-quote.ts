"use client";

import { useEffect, useState } from "react";
import { fetchBasket } from "@/services/basket";
import type { BasketResponse } from "@/types/basket";

type Result = { key: string; data: BasketResponse | null };

/**
 * Prices the basket whenever its courses or code change. The last answer stays
 * on screen (stale) while the next one is on the way.
 */
export function useBasketQuote(
  locale: string,
  courseIds: string[],
  code: string | null,
  enabled: boolean,
) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [data, setData] = useState<BasketResponse | null>(null);
  const request = JSON.stringify({ courseIds, code, locale });
  const key = `${attempt}:${request}`;
  const needed = enabled && courseIds.length > 0;

  useEffect(() => {
    if (!needed) return;
    const controller = new AbortController();
    fetchBasket(JSON.parse(request), controller.signal).then(
      (response) => {
        setResult({ key, data: response });
        setData(response);
      },
      () => {
        if (!controller.signal.aborted) setResult({ key, data: null });
      },
    );
    return () => controller.abort();
  }, [needed, request, key]);

  const settled = result?.key === key;

  return {
    data,
    stale: !settled,
    failed: settled && result.data === null,
    retry: () => setAttempt((count) => count + 1),
  };
}
