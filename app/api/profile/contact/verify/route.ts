import { NextResponse } from "next/server";
import { isIdentifier, mock, readBody } from "@/lib/auth/mock";
import { isTaken, profileError } from "@/lib/profile/mock";
import type { ContactVerifyRequest } from "@/types/profile";

/** A correct code saves the phone number or email as verified. */
export async function POST(request: Request) {
  const { identifier, code } = await readBody<ContactVerifyRequest>(request);
  if (!isIdentifier(identifier)) return profileError("invalid_request", 400);
  if (isTaken(identifier)) return profileError("contact_taken", 409);
  if (code !== mock.code) return profileError("invalid_code", 422);
  return NextResponse.json({
    ...identifier,
    contact: { value: identifier.value, verified: true },
  });
}
