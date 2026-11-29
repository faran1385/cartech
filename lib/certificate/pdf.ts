/** A4 landscape in PDF points. */
const PAGE = { width: 841.89, height: 595.28 };

/** A one-page PDF filled edge to edge by a JPEG of the given pixel size. */
export function jpegToPdf(jpeg: Uint8Array, width: number, height: number) {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;

  function write(chunk: string | Uint8Array) {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
    chunks.push(bytes);
    length += bytes.length;
  }

  /** Objects are numbered in the order they are written, starting at 1. */
  function object(dictionary: string, stream?: Uint8Array) {
    offsets.push(length);
    write(`${offsets.length} 0 obj\n${dictionary}\n`);
    if (stream) {
      write("stream\n");
      write(stream);
      write("\nendstream\n");
    }
    write("endobj\n");
  }

  const draw = encoder.encode(
    `q ${PAGE.width} 0 0 ${PAGE.height} 0 0 cm /Sheet Do Q`,
  );

  // The comment's high bytes tell tools the file is binary.
  write("%PDF-1.4\n%âãÏÓ\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>`,
  );
  object(
    `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
    jpeg,
  );
  object(`<< /Length ${draw.length} >>`, draw);

  const table = length;
  const size = offsets.length + 1;
  write(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for (const offset of offsets) {
    write(`${String(offset).padStart(10, "0")} 00000 n \n`);
  }
  write(`trailer\n<< /Size ${size} /Root 1 0 R >>\n`);
  write(`startxref\n${table}\n%%EOF\n`);

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}
