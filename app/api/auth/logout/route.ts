import { NextResponse } from "next/server";
import { readBody } from "@/lib/auth/mock";

export async function POST(request: Request) {
  await readBody(request);
  return NextResponse.json({ ok: true });
}
