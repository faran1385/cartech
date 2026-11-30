import type { RichBlock, RichText } from "@/types/comment";
import { isSafeHref, isSafeImage } from "./rich-text";

type Marks = Omit<RichText, "text">;

const BLOCK_TAGS = new Set(["DIV", "P", "LI", "UL", "OL", "BLOCKQUOTE"]);

function trimRuns(runs: RichText[]) {
  const result = runs.map((run) => ({
    ...run,
    text: run.text.replaceAll(" ", " "),
  }));
  while (result.length && !result[0].text.trim()) result.shift();
  while (result.length && !result[result.length - 1].text.trim()) result.pop();
  return result;
}

/**
 * Reads what is in the editor into comment blocks. Only the formatting the
 * toolbar offers survives; every other element contributes just its text.
 */
export function readEditor(root: HTMLElement): RichBlock[] {
  const blocks: RichBlock[] = [];
  let line: RichText[] = [];
  let list: RichText[][] | null = null;

  const endLine = () => {
    const runs = trimRuns(line);
    line = [];
    if (!runs.length) return;
    if (list) list.push(runs);
    else blocks.push({ type: "paragraph", children: runs });
  };

  const walk = (node: Node, marks: Marks) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) line.push({ text: node.textContent, ...marks });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    const tag = node.tagName;

    if (tag === "BR") return endLine();
    if (tag === "IMG") {
      endLine();
      const src = node.getAttribute("src") ?? "";
      if (!isSafeImage(src)) return;
      // A picture inside a list splits it, so everything keeps its order.
      if (list?.length) {
        blocks.push({ type: "list", items: list });
        list = [];
      }
      blocks.push({ type: "image", src });
      return;
    }

    const next: Marks = { ...marks };
    if (tag === "B" || tag === "STRONG") next.bold = true;
    if (tag === "I" || tag === "EM") next.italic = true;
    const href = tag === "A" ? node.getAttribute("href") : null;
    if (href && isSafeHref(href)) next.href = href;

    const isBlock = BLOCK_TAGS.has(tag);
    if (isBlock) endLine();
    const opensList = (tag === "UL" || tag === "OL") && !list;
    if (opensList) list = [];
    node.childNodes.forEach((child) => walk(child, next));
    if (isBlock) endLine();
    if (opensList) {
      if (list?.length) blocks.push({ type: "list", items: list });
      list = null;
    }
  };

  root.childNodes.forEach((child) => walk(child, {}));
  endLine();
  return blocks;
}
