import { NextResponse } from "next/server";
import type { ExamErrorBody } from "@/types/exam";

/** An error response of the exam endpoints. */
export function fail(body: ExamErrorBody, status: number) {
  return NextResponse.json(body, { status });
}
