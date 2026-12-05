"use client";

import {
  AlignCenter,
  AlignLeft,
  Bold,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
} from "lucide-react";
import { useEffect, useState, type Ref, type RefObject } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import { AddTimeButton } from "./add-time-button";
import { Tool } from "./editor-tool";
import { LinkField } from "./link-field";

export type EditorCommand =
  | "bold"
  | "italic"
  | "insertUnorderedList"
  | "justifyCenter";

type Pressed = Partial<Record<EditorCommand, boolean>>;

type Props = {
  /** The text, to tell whether the selection is in it. */
  editorRef: RefObject<HTMLDivElement | null>;
  /** The id of the text this toolbar controls. */
  controls: string;
  labels: CourseContent["comments"]["editor"];
  video?: { locale: Locale; addTime: string };
  imageRef: Ref<HTMLButtonElement>;
  onFormat: (command: EditorCommand) => void;
  onAlignStart: () => void;
  onInsertText: (text: string) => void;
  onLinkAdd: (href: string) => void;
  onLinkCancel: () => void;
  onProblem: (message: string | null) => void;
  onPickImage: () => void;
};

function samePressed(before: Pressed, after: Pressed) {
  return (Object.keys(after) as EditorCommand[]).every(
    (command) => before[command] === after[command],
  );
}

/**
 * The buttons above the text. It owns which of them look pressed (that follows
 * the selection) and whether the link field is open, so neither renders the
 * text or the rest of the editor.
 */
export function EditorToolbar({
  editorRef,
  controls,
  labels,
  video,
  imageRef,
  onFormat,
  onAlignStart,
  onInsertText,
  onLinkAdd,
  onLinkCancel,
  onProblem,
  onPickImage,
}: Props) {
  useRenderCount("Editor toolbar");
  const [active, setActive] = useState<Pressed>({});
  const [linkOpen, setLinkOpen] = useState(false);

  // Keeps the pressed state of the buttons.
  useEffect(() => {
    const onSelect = () => {
      const selection = document.getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (!editorRef.current?.contains(range.commonAncestorContainer)) return;
      const next: Pressed = {
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        justifyCenter: document.queryCommandState("justifyCenter"),
      };
      // Moving the caret without changing anything renders nothing.
      setActive((before) => (samePressed(before, next) ? before : next));
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, [editorRef]);

  return (
    <>
      <div
        role="toolbar"
        aria-label={labels.toolbar}
        aria-controls={controls}
        className="flex flex-wrap items-center border-b border-border bg-surface p-1 md:gap-0.5 md:px-2"
      >
        {video && (
          <>
            <Tool
              label={labels.alignStart}
              icon={AlignLeft}
              mirrored
              pressed={!active.justifyCenter}
              onClick={onAlignStart}
            />
            <Tool
              label={labels.alignCenter}
              icon={AlignCenter}
              pressed={!!active.justifyCenter}
              onClick={() => onFormat("justifyCenter")}
            />
          </>
        )}
        <Tool
          label={labels.bold}
          icon={Bold}
          pressed={!!active.bold}
          onClick={() => onFormat("bold")}
        />
        {!video && (
          <Tool
            label={labels.italic}
            icon={Italic}
            pressed={!!active.italic}
            onClick={() => onFormat("italic")}
          />
        )}
        <Tool
          label={labels.link}
          icon={LinkIcon}
          pressed={linkOpen}
          onClick={() => {
            onProblem(null);
            setLinkOpen((open) => !open);
          }}
        />
        {!video && (
          <Tool
            label={labels.list}
            icon={List}
            pressed={!!active.insertUnorderedList}
            onClick={() => onFormat("insertUnorderedList")}
          />
        )}
        <Tool
          ref={imageRef}
          label={labels.image}
          icon={ImageIcon}
          onClick={onPickImage}
        />
        {video && (
          <div className="ms-auto hidden md:block">
            <AddTimeButton
              locale={video.locale}
              label={video.addTime}
              onAdd={onInsertText}
            />
          </div>
        )}
      </div>

      {linkOpen && (
        <LinkField
          labels={labels}
          onAdd={(href) => {
            setLinkOpen(false);
            onLinkAdd(href);
          }}
          onCancel={() => {
            setLinkOpen(false);
            onLinkCancel();
          }}
          onProblem={onProblem}
        />
      )}
    </>
  );
}
