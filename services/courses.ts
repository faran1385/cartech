import { api } from "@/lib/api";
import type { CoursesQuery, CoursesResponse } from "@/types/course";
import type { RatingRequest, RatingResponse } from "@/types/course-detail";

// Client-side service. Components and stores call this, never axios directly.
export async function fetchCourses(
  query: CoursesQuery = {},
): Promise<CoursesResponse> {
  const { data } = await api.get<CoursesResponse>("/courses", {
    params: query,
  });
  return data;
}

export async function rateCourse(slug: string, body: RatingRequest) {
  const { data } = await api.put<RatingResponse>(
    `/courses/${slug}/rating`,
    body,
  );
  return data;
}
