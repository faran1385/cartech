import type { RichBlock, RichText } from "@/types/comment";
import { isSafeHref } from "./rich-text";

type Marks = Omit<RichText, "text">;
type Align = "center" | undefined;

const BLOCK_TAGS = new Set(["DIV", "P", "LI", "UL", "OL", "BLOCKQUOTE"]);

function trimRuns(runs: RichText[]) {
  const result = runs.map((run) => ({
    ...run,
    text: run.text.replaceAll("\u00a0", " "),
  }));
  while (result.length && !result[0].text.trim()) result.shift();
  while (result.length && !result[result.length - 1].text.trim()) result.pop();
  return result;
}

/** The element's own alignment, or the one around it. */
function alignOf(element: HTMLElement, around: Align): Align {
  const own = element.style.textAlign || element.getAttribute("align");
  if (!own) return around;
  return own === "center" ? "center" : undefined;
}

/**
 * Reads what is in the editor into comment blocks. Only the formatting the
 * toolbar offers survives; every other element contributes just its text.
 */
export function readEditor(root: HTMLElement): RichBlock[] {
  const blocks: RichBlock[] = [];
  let line: RichText[] = [];
  let list: { items: RichText[][]; align: Align } | null = null;

  const endLine = (align: Align) => {
    const runs = trimRuns(line);
    line = [];
    if (!runs.length) return;
    if (list) {
      list.items.push(runs);
      list.align ??= align;
    } else {
      blocks.push({
        type: "paragraph",
        children: runs,
        ...(align && { align }),
      });
    }
  };

  const walk = (node: Node, marks: Marks, around: Align) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) line.push({ text: node.textContent, ...marks });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    const tag = node.tagName;

    if (tag === "BR") return endLine(around);

    const next: Marks = { ...marks };
    if (tag === "B" || tag === "STRONG") next.bold = true;
    if (tag === "I" || tag === "EM") next.italic = true;
    const href = tag === "A" ? node.getAttribute("href") : null;
    if (href && isSafeHref(href)) next.href = href;

    const isBlock = BLOCK_TAGS.has(tag);
    const align = isBlock ? alignOf(node, around) : around;
    if (isBlock) endLine(around);
    const opensList = (tag === "UL" || tag === "OL") && !list;
    if (opensList) list = { items: [], align };
    node.childNodes.forEach((child) => walk(child, next, align));
    if (isBlock) endLine(align);
    if (opensList && list) {
      const { items, align: listAlign } = list;
      list = null;
      if (items.length) {
        blocks.push({
          type: "list",
          items,
          ...(listAlign && { align: listAlign }),
        });
      }
    }
  };

  const align = alignOf(root, undefined);
  root.childNodes.forEach((child) => walk(child, {}, align));
  endLine(align);
  return blocks;
}

function runNode({ text, bold, italic, href }: RichText) {
  let node: Node = document.createTextNode(text);
  const wrap = (element: HTMLElement) => {
    element.append(node);
    node = element;
  };
  if (italic) wrap(document.createElement("i"));
  if (bold) wrap(document.createElement("b"));
  if (href && isSafeHref(href)) {
    const anchor = document.createElement("a");
    anchor.href = href;
    wrap(anchor);
  }
  return node;
}

/**
 * Puts a comment's text back into the editor, to be changed. Pictures are not
 * text: they go to the tray under it.
 */
export function writeEditor(root: HTMLElement, body: RichBlock[]) {
  const nodes = body.flatMap((block) => {
    if (block.type === "image") return [];
    const element = document.createElement(
      block.type === "list" ? "ul" : "div",
    );
    if (block.align) element.style.textAlign = block.align;
    if (block.type === "paragraph") {
      element.append(...block.children.map(runNode));
    } else {
      for (const runs of block.items) {
        const item = document.createElement("li");
        item.append(...runs.map(runNode));
        element.append(item);
      }
    }
    return [element];
  });
  root.replaceChildren(...nodes);
}
