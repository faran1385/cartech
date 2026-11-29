import type { CertificateFormat } from "@/types/certificate";
import { paintCertificate } from "./paint";
import { jpegToPdf } from "./pdf";

/** A4 landscape at 300 dots per inch. */
const PRINT_WIDTH = 3508;
/** The sheet's design width: laid out at this size whatever the screen. */
const LAYOUT_WIDTH = 1123;

/**
 * Makes the file in the browser and saves it. If the backend later generates
 * certificates itself, this is the one function to point at its files.
 */
export async function downloadCertificate(
  sheet: HTMLElement,
  format: CertificateFormat,
  fileName: string,
) {
  // A copy off screen: a phone-sized sheet has text too small to measure well.
  const stage = document.createElement("div");
  stage.setAttribute("aria-hidden", "true");
  stage.style.cssText = `position:fixed;top:0;left:-${LAYOUT_WIDTH * 2}px;width:${LAYOUT_WIDTH}px`;
  const copy = sheet.cloneNode(true) as HTMLElement;
  stage.append(copy);
  document.body.append(stage);

  try {
    // Laying the copy out requests any font it needs; then wait for them.
    copy.getBoundingClientRect();
    await document.fonts.ready;
    const canvas = paintCertificate(copy, PRINT_WIDTH);

    if (format === "image") {
      save(await toBlob(canvas, "image/png"), `${fileName}.png`);
    } else {
      const jpeg = await toBlob(canvas, "image/jpeg", 0.95);
      const bytes = new Uint8Array(await jpeg.arrayBuffer());
      save(jpegToPdf(bytes, canvas.width, canvas.height), `${fileName}.pdf`);
    }
  } finally {
    stage.remove();
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      type,
      quality,
    );
  });
}

function save(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Long enough for the browser to have taken the file.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
