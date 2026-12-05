"use client";

import { useEffect } from "react";
import type { CommentsResponse } from "@/types/comment";
import { useCommentsStore, useCommentsStoreApi } from "./comments-provider";
import { useReveal } from "./use-reveal";

/**
 * Brings a comment that was just posted or saved into view, once it is on the
 * page: at once, or when the page that holds it has arrived. Draws nothing.
 */
export function ScrollToComment({ data }: { data: CommentsResponse | null }) {
  const store = useCommentsStoreApi();
  const target = useCommentsStore((state) => state.target);
  const reveal = useReveal();

  useEffect(() => {
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      if (reveal(target)) store.getState().setTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, data, reveal, store]);

  return null;
}
