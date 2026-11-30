import { NextResponse, type NextRequest } from "next/server";
import { queryCourseDetail } from "@/lib/data/course-detail";

// Mock endpoint. Same contract the real backend will expose.
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/courses/[slug]">,
) {
  const { slug } = await params;

  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  const course = queryCourseDetail(
    slug,
    request.nextUrl.searchParams.get("locale") ?? undefined,
  );
  if (!course) {
    return NextResponse.json({ message: "not_found" }, { status: 404 });
  }
  return NextResponse.json(course);
}
