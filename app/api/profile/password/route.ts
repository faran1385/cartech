import { NextResponse } from "next/server";
import { mock, readBody } from "@/lib/auth/mock";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import { profileError } from "@/lib/profile/mock";
import type { PasswordChangeRequest } from "@/types/profile";

export async function POST(request: Request) {
  const { currentPassword, newPassword } =
    await readBody<PasswordChangeRequest>(request);
  if (
    !currentPassword ||
    !newPassword ||
    newPassword.length < MIN_PASSWORD_LENGTH
  ) {
    return profileError("invalid_request", 400);
  }
  if (currentPassword !== mock.accounts[0].password) {
    return profileError("wrong_password", 422);
  }
  if (newPassword === currentPassword) {
    return profileError("same_password", 422);
  }
  return NextResponse.json({ ok: true });
}
