import { NextResponse } from "next/server";
import { isCommentImage } from "@/lib/comments/limits";

/** Takes multipart form data with an "image" file. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File) || !isCommentImage(file)) {
    return NextResponse.json({ message: "invalid_image" }, { status: 422 });
  }
  // Mock only: nothing is stored, so the picture comes back inline.
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  return NextResponse.json({ src: `data:${file.type};base64,${data}` });
}
