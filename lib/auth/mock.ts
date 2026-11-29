import "server-only";
import { NextResponse } from "next/server";
import mock from "@/mocks/auth.json";
import type { AuthErrorCode, Identifier } from "@/types/auth";
import type { AuthUser } from "@/types/user";

/**
 * Shared behaviour of the mock auth routes (app/api/auth). Nothing is stored:
 * mocks/auth.json lists the "existing" accounts and the code that is accepted.
 */
export { mock };

export const mockUser: AuthUser = mock.user;

export function findAccount({ method, value }: Identifier) {
  return mock.accounts.find(
    (account) =>
      account.method === method &&
      account.value.toLowerCase() === value.toLowerCase(),
  );
}

export function isIdentifier(input: unknown): input is Identifier {
  const candidate = input as Partial<Identifier> | null | undefined;
  return (
    (candidate?.method === "phone" || candidate?.method === "email") &&
    typeof candidate.value === "string" &&
    candidate.value.length > 0
  );
}

export function authError(code: AuthErrorCode, status: number) {
  return NextResponse.json({ message: code }, { status });
}

/** Reads the JSON body, after an artificial delay in development. */
export async function readBody<T>(request: Request): Promise<Partial<T>> {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  try {
    return ((await request.json()) ?? {}) as Partial<T>;
  } catch {
    return {};
  }
}
