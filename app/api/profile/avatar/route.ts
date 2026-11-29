import { NextResponse } from "next/server";
import { profileError } from "@/lib/profile/mock";
import { isAvatarFile } from "@/lib/profile/validation";

async function delay() {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

/** Takes multipart form data with an "avatar" file. */
export async function POST(request: Request) {
  await delay();
  const form = await request.formData().catch(() => null);
  const file = form?.get("avatar");
  if (!(file instanceof File) || !isAvatarFile(file)) {
    return profileError("invalid_image", 422);
  }
  // Nothing is stored, so the picture comes back inline.
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  return NextResponse.json({ avatarUrl: `data:${file.type};base64,${data}` });
}

export async function DELETE() {
  await delay();
  return NextResponse.json({ avatarUrl: null });
}
