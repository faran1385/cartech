import { NextResponse } from "next/server";
import { mockUser, readBody } from "@/lib/auth/mock";

/** Stands in for the Google round trip; the real backend defines that flow. */
export async function POST(request: Request) {
  await readBody(request);
  return NextResponse.json({ user: mockUser });
}
