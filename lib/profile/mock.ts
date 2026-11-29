import "server-only";
import { NextResponse } from "next/server";
import { findAccount } from "@/lib/auth/mock";
import mock from "@/mocks/profile.json";
import type { Identifier } from "@/types/auth";
import type { ProfileErrorCode } from "@/types/profile";

/** Shared behaviour of the mock profile routes. Nothing is stored. */
export function profileError(code: ProfileErrorCode, status: number) {
  return NextResponse.json({ message: code }, { status });
}

/** True when the phone or email belongs to somebody else's account. */
export function isTaken(identifier: Identifier) {
  const own = [mock.active.profile, mock.new.profile].some(
    (profile) => profile[identifier.method]?.value === identifier.value,
  );
  return !own && !!findAccount(identifier);
}
