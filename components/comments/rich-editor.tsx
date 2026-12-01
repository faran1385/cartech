"use client";

import {
  AlignCenter,
  AlignLeft,
  Bold,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { useCommentPictures } from "@/hooks/use-comment-pictures";
import { cn } from "@/lib/cn";
import { readEditor, writeEditor } from "@/lib/comments/editor-content";
import type { Locale } from "@/lib/i18n/config";
import { IMAGE_TYPES } from "@/lib/comments/limits";
import { toHref } from "@/lib/comments/rich-text";
import type { CourseContent } from "@/lib/i18n/server";
import type { RichBlock } from "@/types/comment";
import { AddTimeButton } from "./add-time-button";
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

type Command = "bold" | "italic" | "insertUnorderedList" | "justifyCenter";

const toolClass =
  "flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-background hover:text-foreground aria-pressed:bg-background aria-pressed:text-brand-action";

type ToolProps = {
  label: string;
  icon: LucideIcon;
  pressed?: boolean;
  /** For icons that point to where text starts. */
  mirrored?: boolean;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
};

function Tool({
  label,
  icon: Icon,
  pressed,
  mirrored,
  ref,
  onClick,
}: ToolProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // The text keeps its selection while the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={toolClass}
    >
      <Icon
        className={cn("size-[19px]", mirrored && "rtl:-scale-x-100")}
        strokeWidth={1.75}
        aria-hidden
      />
    </button>
  );
}

/**
 * A small rich text editor: bold, italic, links and lists, with pictures
 * attached under the text. It uses the browser's own editing, and only that
 * formatting is read back out (see lib/comments/editor-content.ts), so nothing
 * typed or pasted becomes markup.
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
  const id = useId();
  const editor = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const imageButton = useRef<HTMLButtonElement>(null);
  /** Where the caret was before the link field or file picker took over. */
  const caret = useRef<Range | null>(null);
  /** The text to start from; later renders must not put it back. */
  const [first] = useState(initial);
  const [empty, setEmpty] = useState(
    () => !first?.some((block) => block.type !== "image"),
  );
  const [active, setActive] = useState<Partial<Record<Command, boolean>>>({});
  const [link, setLink] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    const node = editor.current;
    if (!node) return;
    if (first) writeEditor(node, first);
    if (!autoFocus) return;
    node.focus({ preventScroll: true });
    // Typing continues after what is already there.
    const end = node.lastElementChild ?? node;
    document.getSelection()?.collapse(end, end.childNodes.length);
  }, [autoFocus, first]);

  // Keeps the caret and the pressed state of the buttons.
  useEffect(() => {
    const onSelect = () => {
      const selection = document.getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (!editor.current?.contains(range.commonAncestorContainer)) return;
      caret.current = range.cloneRange();
      setActive({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        justifyCenter: document.queryCommandState("justifyCenter"),
      });
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, []);

  function sync() {
    const node = editor.current;
    if (!node) return;
    setEmpty(!node.textContent && !node.querySelector("li"));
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
    const after = document.createTextNode(" ");
    element.after(after);
    range.setStartAfter(after);
    range.collapse(true);
    const selection = document.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    sync();
  }

  function format(command: Command) {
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

  function addLink() {
    const href = toHref(link ?? "");
    if (!href) {
      setProblem(labels.linkInvalid);
      return;
    }
    setLink(null);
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

  function removePicture(id: number) {
    // Its button disappears, so the focus needs somewhere to be.
    imageButton.current?.focus({ preventScroll: true });
    attachments.remove(id);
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
      <div
        role="toolbar"
        aria-label={labels.toolbar}
        aria-controls={id}
        className="flex flex-wrap items-center border-b border-border bg-surface p-1 md:gap-0.5 md:px-2"
      >
        {video && (
          <>
            <Tool
              label={labels.alignStart}
              icon={AlignLeft}
              mirrored
              pressed={!active.justifyCenter}
              onClick={alignStart}
            />
            <Tool
              label={labels.alignCenter}
              icon={AlignCenter}
              pressed={!!active.justifyCenter}
              onClick={() => format("justifyCenter")}
            />
          </>
        )}
        <Tool
          label={labels.bold}
          icon={Bold}
          pressed={!!active.bold}
          onClick={() => format("bold")}
        />
        {!video && (
          <Tool
            label={labels.italic}
            icon={Italic}
            pressed={!!active.italic}
            onClick={() => format("italic")}
          />
        )}
        <Tool
          label={labels.link}
          icon={LinkIcon}
          pressed={link !== null}
          onClick={() => {
            setProblem(null);
            setLink((value) => (value === null ? "" : null));
          }}
        />
        {!video && (
          <Tool
            label={labels.list}
            icon={List}
            pressed={!!active.insertUnorderedList}
            onClick={() => format("insertUnorderedList")}
          />
        )}
        <Tool
          ref={imageButton}
          label={labels.image}
          icon={ImageIcon}
          onClick={() => {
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
        {video && (
          <div className="ms-auto hidden md:block">
            <AddTimeButton
              locale={video.locale}
              label={video.addTime}
              onAdd={insertText}
            />
          </div>
        )}
      </div>

      {link !== null && (
        <div className="flex items-center gap-2 border-b border-border p-2">
          <input
            // Opened by a press on the link button, to be typed into.
            autoFocus
            type="url"
            inputMode="url"
            dir="ltr"
            aria-label={labels.linkLabel}
            placeholder={labels.linkLabel}
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addLink();
              }
              if (event.key === "Escape") {
                setLink(null);
                setProblem(null);
                restore();
              }
            }}
            className="h-11 min-w-0 flex-1 rounded-[10px] border border-border bg-background px-3 text-base outline-none placeholder:text-muted focus-visible:border-brand focus-visible:outline-none rtl:placeholder:text-right"
          />
          <button
            type="button"
            onClick={addLink}
            className="h-11 flex-none cursor-pointer rounded-[10px] px-3 text-[15px] font-medium text-brand-action hover:bg-surface"
          >
            {labels.linkAdd}
          </button>
        </div>
      )}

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
          ref={editor}
          id={id}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          dir="auto"
          data-lenis-prevent
          onInput={sync}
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
