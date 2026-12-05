"use client";

import { useEffect, useEffectEvent } from "react";
import { useCommentsStore } from "./comments-provider";

type Props = {
  /** What the server counted. */
  total: number;
  onTotal?: (total: number) => void;
};

/** Tells the page the number of comments. Draws nothing. */
export function CommentsTotalReporter({ total, onTotal }: Props) {
  const posted = useCommentsStore((state) => state.postedCount);
  const known = total + posted;
  const report = useEffectEvent((value: number) => onTotal?.(value));

  useEffect(() => {
    report(known);
  }, [known]);

  return null;
}
