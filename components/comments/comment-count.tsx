"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { useCommentsStore } from "./comments-provider";

type Props = {
  locale: Locale;
  /** What the server counted. */
  total: number;
};

/** The number beside the heading. Follows what was posted in this visit. */
export function CommentCount({ locale, total }: Props) {
  useRenderCount("Comment count");
  const posted = useCommentsStore((state) => state.postedCount);

  return (
    <span className="tabular text-base text-muted md:text-[18px]">
      {formatNumber(locale, total + posted)}
    </span>
  );
}
