export type Course = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  coverImage: string;
  teacher: string;
  /** Price in the smallest displayed unit; currency is separate. */
  price: number;
  currency: string;
  durationMinutes: number;
  sessionsCount: number;
  rating: number;
  ratingCount: number;
};

export type CoursesQuery = {
  search?: string;
  page?: number;
  pageSize?: number;
};

export type CoursesResponse = {
  items: Course[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};
