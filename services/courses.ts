import { api } from "@/lib/api";
import type { CoursesQuery, CoursesResponse } from "@/types/course";

// Client-side service. Components and stores call this, never axios directly.
export async function fetchCourses(
  query: CoursesQuery = {},
): Promise<CoursesResponse> {
  const { data } = await api.get<CoursesResponse>("/courses", {
    params: query,
  });
  return data;
}
