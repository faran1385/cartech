import { NextResponse } from "next/server";
import {
  authError,
  findAccount,
  isIdentifier,
  mock,
  readBody,
} from "@/lib/auth/mock";
import type { SignupRequest } from "@/types/auth";

/** Starts a sign-up: sends a code to the new phone number or email. */
export async function POST(request: Request) {
  const { identifier, password } = await readBody<SignupRequest>(request);
  if (!isIdentifier(identifier) || !password) {
    return authError("invalid_request", 400);
  }
  if (findAccount(identifier)) return authError("account_exists", 409);
  return NextResponse.json({ resendAfter: mock.resendAfter });
}
