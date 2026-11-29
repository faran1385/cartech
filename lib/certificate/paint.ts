/**
 * Draws the certificate's markup onto a canvas, for the downloaded PDF and
 * image. Positions, sizes and colors are read from the browser's own layout,
 * so the files cannot drift from what the page shows. It covers what the sheet
 * uses and no more: fills, borders, rounded corners, text and stroked icons.
 */
export function paintCertificate(sheet: HTMLElement, width: number) {
  const bounds = sheet.getBoundingClientRect();
  const scale = width / bounds.width;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round(bounds.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  context.scale(scale, scale);
  context.translate(-bounds.x, -bounds.y);
  paintElement(context, sheet);
  return canvas;
}

type Context = CanvasRenderingContext2D;

function paintElement(context: Context, element: Element) {
  if (element instanceof SVGSVGElement) {
    paintIcon(context, element);
    return;
  }

  const style = getComputedStyle(element);
  paintBox(context, element.getBoundingClientRect(), style);
  for (const node of element.childNodes) {
    if (node instanceof Text) paintText(context, node, style);
    else if (node instanceof Element) paintElement(context, node);
  }
}

/** Background, then either an even border or a bottom rule. */
function paintBox(context: Context, box: DOMRect, style: CSSStyleDeclaration) {
  const corner = style.borderTopLeftRadius;
  const radius = Math.min(
    corner.endsWith("%")
      ? (box.width * parseFloat(corner)) / 100
      : parseFloat(corner),
    box.width / 2,
    box.height / 2,
  );

  context.beginPath();
  context.roundRect(box.x, box.y, box.width, box.height, radius);
  context.fillStyle = style.backgroundColor;
  context.fill();

  const top = parseFloat(style.borderTopWidth);
  const bottom = parseFloat(style.borderBottomWidth);
  if (top > 0) {
    context.beginPath();
    context.roundRect(
      box.x + top / 2,
      box.y + top / 2,
      box.width - top,
      box.height - top,
      Math.max(0, radius - top / 2),
    );
    context.lineWidth = top;
    context.strokeStyle = style.borderTopColor;
    context.stroke();
  } else if (bottom > 0) {
    context.fillStyle = style.borderBottomColor;
    context.fillRect(box.x, box.bottom - bottom, box.width, bottom);
  }
}

type Line = {
  start: number;
  end: number;
  top: number;
  height: number;
  left: number;
  right: number;
};

/** Where the browser broke a text node into lines. */
function textLines(node: Text) {
  const range = document.createRange();
  const lines: Line[] = [];
  let offset = 0;

  for (const character of node.data) {
    const start = offset;
    offset += character.length;
    if (!character.trim()) continue;

    range.setStart(node, start);
    range.setEnd(node, offset);
    const box = range.getBoundingClientRect();
    const line = lines.at(-1);
    if (line && Math.abs(box.top - line.top) < box.height / 2) {
      line.end = offset;
      line.left = Math.min(line.left, box.left);
      line.right = Math.max(line.right, box.right);
    } else {
      const { top, height, left, right } = box;
      lines.push({ start, end: offset, top, height, left, right });
    }
  }
  return lines;
}

function paintText(context: Context, node: Text, style: CSSStyleDeclaration) {
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.fillStyle = style.color;
  context.direction = style.direction === "rtl" ? "rtl" : "ltr";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  // Not in every browser yet. Without it the line is a little wider.
  if ("letterSpacing" in context) {
    context.letterSpacing =
      style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  }

  for (const line of textLines(node)) {
    // A whole line at a time, so Farsi letters join and mixed text orders itself.
    const text = node.data.slice(line.start, line.end);
    const metrics = context.measureText(text);
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;
    context.fillText(
      text,
      (line.left + line.right) / 2,
      line.top + (line.height * ascent) / (ascent + descent),
    );
  }
}

/** Lucide icons: paths and circles on a square grid, stroked only. */
function paintIcon(context: Context, icon: SVGSVGElement) {
  const box = icon.getBoundingClientRect();
  const style = getComputedStyle(icon);
  const grid = icon.viewBox.baseVal;

  context.save();
  context.translate(box.x, box.y);
  context.scale(box.width / grid.width, box.height / grid.height);
  context.strokeStyle = style.color;
  context.lineWidth = parseFloat(style.strokeWidth);
  context.lineCap = "round";
  context.lineJoin = "round";

  for (const shape of icon.children) {
    if (shape instanceof SVGPathElement) {
      context.stroke(new Path2D(shape.getAttribute("d") ?? ""));
    } else if (shape instanceof SVGCircleElement) {
      const { cx, cy, r } = shape;
      context.beginPath();
      context.arc(
        cx.baseVal.value,
        cy.baseVal.value,
        r.baseVal.value,
        0,
        Math.PI * 2,
      );
      context.stroke();
    }
  }
  context.restore();
}
