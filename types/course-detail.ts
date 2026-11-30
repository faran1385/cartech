import type { Course } from "./course";

export type CurriculumItem = {
  id: string;
  title: string;
} & (
  | {
      kind: "video";
      durationSeconds: number;
      filesCount: number;
      /** Watchable without buying the course. Set by the admin. */
      freePreview: boolean;
    }
  | { kind: "quiz"; questionsCount: number }
  | { kind: "exam" }
);

export type CurriculumSection = {
  id: string;
  title: string;
  items: CurriculumItem[];
};

export type CourseDetail = Course & {
  /** One string per paragraph. */
  description: string[];
  learn: string[];
  /** null when the course has no preview video. */
  preview: { durationSeconds: number; videoUrl: string | null } | null;
  /** How many ratings gave 5, 4, 3, 2 and 1 stars, in that order. */
  ratingCounts: number[];
  sections: CurriculumSection[];
  faq: { question: string; answer: string }[];
};

/** What the signed-in person has done with a course they own. */
export type Enrollment = {
  /** Videos watched to the end, counted from the first. */
  watchedCount: number;
  /** The next video and how much of it has been watched, 0 to 100. */
  current: { itemId: string; percent: number } | null;
  /** Their stars, 1 to 5, or null before they have rated. */
  rating: number | null;
};

export type RatingRequest = { stars: number };
export type RatingResponse = { rating: number };
