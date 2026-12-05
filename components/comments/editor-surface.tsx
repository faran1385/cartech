"use client";

import {
  useEffect,
  useImperativeHandle,
  useState,
  type KeyboardEvent,
  type Ref,
  type RefObject,
} from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { cn } from "@/lib/cn";
import { writeEditor } from "@/lib/comments/editor-content";
import type { RichBlock } from "@/types/comment";

export type SurfaceHandle = {
  /** Looks at the text again, to show or hide the placeholder. */
  refresh: () => void;
};

type Props = {
  ref?: Ref<SurfaceHandle>;
  /** The editable element, shared with the editor around it. */
  nodeRef: RefObject<HTMLDivElement | null>;
  id: string;
  /** Accessible name and placeholder. */
  label: string;
  autoFocus?: boolean;
  /** The text being changed, when editing. Read once. */
  initial?: RichBlock[];
  onInput: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
};

/**
 * The editable text and its placeholder. Whether it is empty is the only
 * thing that changes here as someone types, so only this renders.
 */
export function EditorSurface({
  ref,
  nodeRef,
  id,
  label,
  autoFocus,
  initial,
  onInput,
  onKeyDown,
}: Props) {
  useRenderCount("Editor surface");
  /** The text to start from; later renders must not put it back. */
  const [first] = useState(initial);
  const [empty, setEmpty] = useState(
    () => !first?.some((block) => block.type !== "image"),
  );

  useImperativeHandle(
    ref,
    () => ({
      refresh() {
        const node = nodeRef.current;
        if (node) setEmpty(!node.textContent && !node.querySelector("li"));
      },
    }),
    [nodeRef],
  );

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    if (first) writeEditor(node, first);
    if (!autoFocus) return;
    node.focus({ preventScroll: true });
    // Typing continues after what is already there.
    const end = node.lastElementChild ?? node;
    document.getSelection()?.collapse(end, end.childNodes.length);
  }, [autoFocus, first, nodeRef]);

  return (
    <div className="relative">
      {empty && (
        <span
          aria-hidden
          className="pointer-events-none absolute start-4 top-4 text-base leading-normal text-muted"
        >
          {label}
        </span>
      )}
      <div
        ref={nodeRef}
        id={id}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        dir="auto"
        data-lenis-prevent
        onInput={onInput}
        onKeyDown={onKeyDown}
        // Pasted and dropped content arrives as plain text only.
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand(
            "insertText",
            false,
            event.clipboardData.getData("text/plain"),
          );
        }}
        onDrop={(event) => event.preventDefault()}
        className={cn(
          "max-h-80 min-h-28 overflow-y-auto p-4 text-base leading-normal break-words outline-none focus-visible:outline-none",
          "[&_a]:text-brand-action [&_a]:underline [&_ul]:list-disc [&_ul]:ps-5",
        )}
      />
    </div>
  );
}
