"use client";

import {
  Bold,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { readEditor } from "@/lib/comments/editor-content";
import { IMAGE_TYPES, isCommentImage } from "@/lib/comments/limits";
import { toHref } from "@/lib/comments/rich-text";
import type { CourseContent } from "@/lib/i18n/server";
import { uploadCommentImage } from "@/services/comments";
import type { RichBlock } from "@/types/comment";

export type RichEditorProps = {
  /** Accessible name and placeholder. */
  label: string;
  labels: CourseContent["comments"]["editor"];
  autoFocus?: boolean;
  onChange: (body: RichBlock[]) => void;
  /** Ctrl or Command with Enter. */
  onSubmit: () => void;
  /** Buttons under the text. */
  children: ReactNode;
};

type Command = "bold" | "italic" | "insertUnorderedList";

const toolClass =
  "flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-background hover:text-foreground aria-pressed:bg-background aria-pressed:text-brand-action";

type ToolProps = {
  label: string;
  icon: LucideIcon;
  pressed?: boolean;
  onClick: () => void;
};

function Tool({ label, icon: Icon, pressed, onClick }: ToolProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // The text keeps its selection while the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={toolClass}
    >
      <Icon className="size-[19px]" strokeWidth={1.75} aria-hidden />
    </button>
  );
}

/**
 * A small rich text editor: bold, italic, links, lists and pictures. It uses
 * the browser's own editing, and only that formatting is read back out (see
 * lib/comments/editor-content.ts), so nothing typed or pasted becomes markup.
 */
export default function RichEditor({
  label,
  labels,
  autoFocus,
  onChange,
  onSubmit,
  children,
}: RichEditorProps) {
  const id = useId();
  const editor = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  /** Where the caret was before the link field or file picker took over. */
  const caret = useRef<Range | null>(null);
  const [empty, setEmpty] = useState(true);
  const [active, setActive] = useState<Partial<Record<Command, boolean>>>({});
  const [link, setLink] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (autoFocus) editor.current?.focus({ preventScroll: true });
  }, [autoFocus]);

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
      });
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, []);

  function sync() {
    const node = editor.current;
    if (!node) return;
    setEmpty(!node.textContent && !node.querySelector("img, li"));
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

  async function addImage(file: File) {
    setProblem(null);
    if (!isCommentImage(file)) {
      setProblem(labels.imageInvalid);
      return;
    }
    setUploading(true);
    try {
      const { src } = await uploadCommentImage(file);
      // The editor may have been closed while the picture was on its way.
      if (!editor.current) return;
      const image = document.createElement("img");
      image.src = src;
      image.alt = "";
      insert(image);
    } catch {
      setProblem(labels.imageError);
    } finally {
      setUploading(false);
    }
  }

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
        <Tool
          label={labels.bold}
          icon={Bold}
          pressed={!!active.bold}
          onClick={() => format("bold")}
        />
        <Tool
          label={labels.italic}
          icon={Italic}
          pressed={!!active.italic}
          onClick={() => format("italic")}
        />
        <Tool
          label={labels.link}
          icon={LinkIcon}
          pressed={link !== null}
          onClick={() => {
            setProblem(null);
            setLink((value) => (value === null ? "" : null));
          }}
        />
        <Tool
          label={labels.list}
          icon={List}
          pressed={!!active.insertUnorderedList}
          onClick={() => format("insertUnorderedList")}
        />
        <Tool
          label={labels.image}
          icon={ImageIcon}
          onClick={() => picker.current?.click()}
        />
        <input
          ref={picker}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void addImage(file);
          }}
        />
        {uploading && (
          <span role="status" className="ms-2 text-muted">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            <span className="sr-only">{labels.uploading}</span>
          </span>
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
            "[&_a]:text-brand-action [&_a]:underline [&_img]:my-2 [&_img]:max-h-40 [&_img]:max-w-full [&_img]:rounded-md [&_ul]:list-disc [&_ul]:ps-5",
          )}
        />
      </div>

      {problem && (
        <p role="alert" className="px-4 pb-1 text-[14px] text-error">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2 px-3 pt-1 pb-3">
        {children}
      </div>
    </div>
  );
}
