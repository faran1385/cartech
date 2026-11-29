import { NextResponse } from "next/server";
import { authError, isIdentifier, mock, readBody } from "@/lib/auth/mock";
import type { OtpRequest } from "@/types/auth";

/** Answers the same way for unknown accounts, so nobody can probe for them. */
export async function POST(request: Request) {
  const { identifier } = await readBody<OtpRequest>(request);
  if (!isIdentifier(identifier)) return authError("invalid_request", 400);
  return NextResponse.json({ resendAfter: mock.resendAfter });
}
