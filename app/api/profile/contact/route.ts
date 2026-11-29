import { NextResponse } from "next/server";
import { isIdentifier, mock, readBody } from "@/lib/auth/mock";
import { isTaken, profileError } from "@/lib/profile/mock";
import type { ContactCodeRequest } from "@/types/profile";

/** Sends a code to a phone number or email being added, changed or verified. */
export async function POST(request: Request) {
  const { identifier } = await readBody<ContactCodeRequest>(request);
  if (!isIdentifier(identifier)) return profileError("invalid_request", 400);
  if (isTaken(identifier)) return profileError("contact_taken", 409);
  return NextResponse.json({ resendAfter: mock.resendAfter });
}
