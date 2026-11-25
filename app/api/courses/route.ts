import { NextResponse, type NextRequest } from "next/server";
import { queryCourses } from "@/lib/data/courses";

// Mock endpoint. Same contract the real backend will expose.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  // Artificial latency in development so loading states are visible.
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  const result = queryCourses({
    locale: params.get("locale") ?? undefined,
    search: params.get("search") ?? undefined,
    page: Number(params.get("page")) || undefined,
    pageSize: Number(params.get("pageSize")) || undefined,
  });

  return NextResponse.json(result);
}
