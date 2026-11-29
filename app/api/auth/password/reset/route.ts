import { NextResponse } from "next/server";
import { authError, mock, readBody } from "@/lib/auth/mock";
import type { PasswordResetRequest } from "@/types/auth";

export async function POST(request: Request) {
  const { resetToken, password } =
    await readBody<PasswordResetRequest>(request);
  if (!password) return authError("invalid_request", 400);
  if (resetToken !== mock.resetToken) return authError("invalid_token", 401);
  return NextResponse.json({ ok: true });
}
