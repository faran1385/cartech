import { NextResponse } from "next/server";
import {
  authError,
  isIdentifier,
  mock,
  mockUser,
  readBody,
} from "@/lib/auth/mock";
import type { OtpVerifyRequest } from "@/types/auth";

export async function POST(request: Request) {
  const { identifier, purpose, code } =
    await readBody<OtpVerifyRequest>(request);
  if (!isIdentifier(identifier) || !purpose) {
    return authError("invalid_request", 400);
  }
  if (code !== mock.code) return authError("invalid_code", 422);
  return NextResponse.json(
    purpose === "signup"
      ? { purpose, user: mockUser }
      : { purpose, resetToken: mock.resetToken },
  );
}
