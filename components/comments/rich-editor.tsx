"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import type { useCommentPictures } from "@/hooks/use-comment-pictures";
import { readEditor } from "@/lib/comments/editor-content";
import { IMAGE_TYPES } from "@/lib/comments/limits";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { RichBlock } from "@/types/comment";
import { AddTimeButton } from "./add-time-button";
import { EditorSurface, type SurfaceHandle } from "./editor-surface";
import { EditorToolbar, type EditorCommand } from "./editor-toolbar";
import { PictureTray } from "./picture-tray";

export type RichEditorProps = {
  /** Accessible name and placeholder. */
  label: string;
  labels: CourseContent["comments"]["editor"];
  autoFocus?: boolean;
  /** For comments on a video: alignment and "add time" instead of lists. */
  video?: { locale: Locale; addTime: string };
  /** The text being changed, when editing. Read once. */
  initial?: RichBlock[];
  /** Pictures are held beside the text, not inside it. */
  attachments: ReturnType<typeof useCommentPictures>;
  /** The formatted text; pictures are not part of it. */
  onChange: (body: RichBlock[]) => void;
  /** Ctrl or Command with Enter. */
  onSubmit: () => void;
  /** Buttons under the text. */
  children: ReactNode;
};

/**
 * A small rich text editor: bold, italic, links and lists, with pictures
 * attached under the text. It uses the browser's own editing, and only that
 * formatting is read back out (see lib/comments/editor-content.ts), so nothing
 * typed or pasted becomes markup.
 *
 * This part holds the editing commands and the message under the text. The
 * toolbar (pressed buttons, link field) and the text (placeholder) each own
 * the state that changes while someone types, so typing renders neither this
 * nor the other.
 */
export default function RichEditor({
  label,
  labels,
  autoFocus,
  video,
  initial,
  attachments,
  onChange,
  onSubmit,
  children,
}: RichEditorProps) {
  useRenderCount("Editor shell");
  const id = useId();
  const editor = useRef<HTMLDivElement>(null);
  const surface = useRef<SurfaceHandle>(null);
  const picker = useRef<HTMLInputElement>(null);
  const imageButton = useRef<HTMLButtonElement>(null);
  /** Where the caret was before the link field or file picker took over. */
  const caret = useRef<Range | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  // Remembers the caret, for putting it back.
  useEffect(() => {
    const onSelect = () => {
      const selection = document.getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (!editor.current?.contains(range.commonAncestorContainer)) return;
      caret.current = range.cloneRange();
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, []);

  function sync() {
    const node = editor.current;
    if (!node) return;
    surface.current?.refresh();
    onChange(readEditor(node));
  }

  /** Puts the caret back, or at the end when there was none. */
  function restore() {
    const node = editor.current;
    const selection = document.getSelection();
    if (!node || !selection) return null;
    let range = caret.current;
    if (!range || !node.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(node);
      range.collapse(false);
    }
    node.focus({ preventScroll: true });
    selection.removeAllRanges();
    selection.addRange(range);
    return range;
  }

  /** Inserts an element at the caret and moves the caret after it. */
  function insert(element: HTMLElement) {
    const range = restore();
    if (!range) return;
    range.deleteContents();
    range.insertNode(element);
    const after = document.createTextNode(" ");
    element.after(after);
    range.setStartAfter(after);
    range.collapse(true);
    const selection = document.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    sync();
  }

  function format(command: EditorCommand) {
    restore();
    document.execCommand(command);
    sync();
  }

  /** Back from centred to the side the text starts on. */
  function alignStart() {
    restore();
    const node = editor.current;
    const rtl = !!node && getComputedStyle(node).direction === "rtl";
    document.execCommand(rtl ? "justifyRight" : "justifyLeft");
    sync();
  }

  /** Writes at the caret, apart from the word before it. */
  function insertText(text: string) {
    const range = restore();
    if (!range) return;
    const before = range.startContainer.textContent?.slice(
      0,
      range.startOffset,
    );
    const gap = before && !/\s$/.test(before) ? " " : "";
    document.execCommand("insertText", false, `${gap}${text} `);
    sync();
  }

  function addLink(href: string) {
    setProblem(null);
    const range = restore();
    if (range && !range.collapsed) {
      document.execCommand("createLink", false, href);
      sync();
      return;
    }
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = href.replace(/^(https?:\/\/|mailto:)/, "");
    insert(anchor);
  }

  function cancelLink() {
    setProblem(null);
    restore();
  }

  function removePicture(pictureId: number) {
    // Its button disappears, so the focus needs somewhere to be.
    imageButton.current?.focus({ preventScroll: true });
    attachments.remove(pictureId);
  }

  const message =
    problem ?? (attachments.problem && labels[attachments.problem]);

  function onKeyDown(event: KeyboardEvent) {
    if (!event.ctrlKey && !event.metaKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      onSubmit();
    }
    // Underline is not offered, so it would be lost on posting.
    if (event.key.toLowerCase() === "u") event.preventDefault();
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background transition-colors focus-within:border-brand">
      <EditorToolbar
        editorRef={editor}
        controls={id}
        labels={labels}
        video={video}
        imageRef={imageButton}
        onFormat={format}
        onAlignStart={alignStart}
        onInsertText={insertText}
        onLinkAdd={addLink}
        onLinkCancel={cancelLink}
        onProblem={setProblem}
        onPickImage={() => {
          setProblem(null);
          picker.current?.click();
        }}
      />
      <input
        ref={picker}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setProblem(null);
          void attachments.add(file);
        }}
      />

      <EditorSurface
        ref={surface}
        nodeRef={editor}
        id={id}
        label={label}
        autoFocus={autoFocus}
        initial={initial}
        onInput={sync}
        onKeyDown={onKeyDown}
      />

      <PictureTray
        pictures={attachments.pictures}
        labels={labels}
        onRemove={removePicture}
      />

      {message && (
        <p role="alert" className="px-4 pb-1 text-[14px] text-error">
          {message}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2 px-3 pt-1 pb-3">
        {/* On phones "add time" sits beside the post button. */}
        {video && (
          <div className="me-auto md:hidden">
            <AddTimeButton
              locale={video.locale}
              label={video.addTime}
              onAdd={insertText}
            />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
