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
  category: CourseCategory;
  /** Line illustration to show while a course has no cover photo. */
  artwork: CourseArtworkName;
  hasFreePreview: boolean;
  hasCertificate: boolean;
};

export type CourseCategory =
  "engine" | "electrical" | "brakes" | "maintenance" | "drivetrain";

export type CourseArtworkName =
  | "engine"
  | "brakes"
  | "battery"
  | "codes"
  | "oil"
  | "tires"
  | "cooling"
  | "gearbox"
  | "sensors"
  | "climate";

export type CoursesQuery = {
  /** Language of titles and descriptions. */
  locale?: string;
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
