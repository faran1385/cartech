"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { useCommentsStore } from "./comments-provider";

/** Says "posted" or "saved" to screen readers. */
export function CommentsAnnouncer() {
  useRenderCount("Announcer");
  const announcement = useCommentsStore((state) => state.announcement);

  return (
    <p role="status" className="sr-only">
      {announcement}
    </p>
  );
}
