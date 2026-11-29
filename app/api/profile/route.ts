import { NextResponse, type NextRequest } from "next/server";
import { readBody } from "@/lib/auth/mock";
import { queryProfile } from "@/lib/data/profile";
import { profileError } from "@/lib/profile/mock";
import { isPostalCode } from "@/lib/profile/validation";
import type { ProfileUpdate } from "@/types/profile";

// Mock endpoint. Same contract the real backend will expose.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  return NextResponse.json(
    queryProfile({
      locale: params.get("locale") ?? undefined,
      demo: params.get("demo") ?? undefined,
    }),
  );
}

const fields = ["firstName", "lastName", "address", "postalCode"] as const;

/** Returns the saved fields. An empty string clears a field. */
export async function PATCH(request: Request) {
  const body = await readBody<ProfileUpdate>(request);
  const saved: ProfileUpdate = {};

  for (const field of fields) {
    const value: unknown = body[field];
    if (value === undefined) continue;
    if (value !== null && typeof value !== "string") {
      return profileError("invalid_request", 400);
    }
    saved[field] = value?.trim() || null;
  }

  if (
    Object.keys(saved).length === 0 ||
    !isPostalCode(saved.postalCode ?? "")
  ) {
    return profileError("invalid_request", 400);
  }
  return NextResponse.json(saved);
}
