import { NextResponse } from "next/server";
import {
  authError,
  findAccount,
  isIdentifier,
  mockUser,
  readBody,
} from "@/lib/auth/mock";
import type { LoginRequest } from "@/types/auth";

export async function POST(request: Request) {
  const { identifier, password } = await readBody<LoginRequest>(request);
  if (!isIdentifier(identifier) || !password) {
    return authError("invalid_request", 400);
  }
  if (findAccount(identifier)?.password !== password) {
    return authError("invalid_credentials", 401);
  }
  return NextResponse.json({ user: mockUser });
}
