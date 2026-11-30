import { NextResponse } from "next/server";
import { queryCourseDetail } from "@/lib/data/course-detail";
import type { RatingRequest } from "@/types/course-detail";

// Mock endpoint: nothing is stored. The real one must check enrollment.
export async function PUT(
  request: Request,
  { params }: RouteContext<"/api/courses/[slug]/rating">,
) {
  const { slug } = await params;
  const body = (await request
    .json()
    .catch(() => null)) as Partial<RatingRequest> | null;

  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  if (!queryCourseDetail(slug)) {
    return NextResponse.json({ message: "not_found" }, { status: 404 });
  }
  const stars = body?.stars;
  if (!Number.isInteger(stars) || !stars || stars < 1 || stars > 5) {
    return NextResponse.json({ message: "invalid_rating" }, { status: 422 });
  }
  return NextResponse.json({ rating: stars });
}
