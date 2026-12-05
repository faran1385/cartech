"use client";

import { useState } from "react";
import { toHref } from "@/lib/comments/rich-text";
import type { CourseContent } from "@/lib/i18n/server";

type Props = {
  labels: CourseContent["comments"]["editor"];
  onAdd: (href: string) => void;
  onCancel: () => void;
  onProblem: (message: string | null) => void;
};

/** The address box under the toolbar. What is typed in it renders nothing else. */
export function LinkField({ labels, onAdd, onCancel, onProblem }: Props) {
  const [value, setValue] = useState("");

  function add() {
    const href = toHref(value);
    if (!href) {
      onProblem(labels.linkInvalid);
      return;
    }
    onAdd(href);
  }

  return (
    <div className="flex items-center gap-2 border-b border-border p-2">
      <input
        // Opened by a press on the link button, to be typed into.
        autoFocus
        type="url"
        inputMode="url"
        dir="ltr"
        aria-label={labels.linkLabel}
        placeholder={labels.linkLabel}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            add();
          }
          if (event.key === "Escape") onCancel();
        }}
        className="h-11 min-w-0 flex-1 rounded-[10px] border border-border bg-background px-3 text-base outline-none placeholder:text-muted focus-visible:border-brand focus-visible:outline-none rtl:placeholder:text-right"
      />
      <button
        type="button"
        onClick={add}
        className="h-11 flex-none cursor-pointer rounded-[10px] px-3 text-[15px] font-medium text-brand-action hover:bg-surface"
      >
        {labels.linkAdd}
      </button>
    </div>
  );
}
