import type { RichBlock, RichText } from "@/types/comment";

/** Web and mail addresses only: never javascript: or data: links. */
export function isSafeHref(href: string) {
  return /^(https?:\/\/|mailto:)/i.test(href);
}

/** Pictures come from the web, or inline from the mock upload. */
export function isSafeImage(src: string) {
  return /^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(src);
}

/** "example.com" -> "https://example.com"; null when it is not an address. */
export function toHref(input: string) {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  if (isSafeHref(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  return /^[^/]+\.[^/]{2,}/.test(value) ? `https://${value}` : null;
}

function isRichText(value: unknown): value is RichText {
  const run = value as Partial<RichText> | null;
  return (
    typeof run?.text === "string" &&
    (run.href === undefined ||
      (typeof run.href === "string" && isSafeHref(run.href)))
  );
}

function isRuns(value: unknown): value is RichText[] {
  return Array.isArray(value) && value.every(isRichText);
}

function isBlock(value: unknown): value is RichBlock {
  const block = value as {
    type?: unknown;
    children?: unknown;
    items?: unknown;
    src?: unknown;
    align?: unknown;
  } | null;
  if (block?.align !== undefined && block.align !== "center") return false;
  if (block?.type === "paragraph") return isRuns(block.children);
  if (block?.type === "list") {
    return Array.isArray(block.items) && block.items.every(isRuns);
  }
  return (
    block?.type === "image" &&
    typeof block.src === "string" &&
    isSafeImage(block.src)
  );
}

function runsText(runs: RichText[]) {
  return runs.map((run) => run.text).join("");
}

/** The comment as one line of plain text, for quoting it in a reply. */
export function toPlainText(body: RichBlock[], photoLabel: string) {
  return body
    .map((block) => {
      if (block.type === "image") return photoLabel;
      if (block.type === "list") return block.items.map(runsText).join(" ");
      return runsText(block.children);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** A well-formed body with something in it. */
export function isCommentBody(value: unknown): value is RichBlock[] {
  return (
    Array.isArray(value) &&
    value.every(isBlock) &&
    toPlainText(value, "photo").length > 0
  );
}
