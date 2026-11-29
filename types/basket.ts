import type { Course } from "./course";

export type BasketItem = Pick<
  Course,
  | "id"
  | "slug"
  | "title"
  | "teacher"
  | "price"
  | "currency"
  | "artwork"
  | "sessionsCount"
  | "durationMinutes"
>;

export type Coupon = {
  code: string;
  /** Taken off the total, never off a single course. */
  percent: number;
};

export type BasketRequest = {
  courseIds: string[];
  code?: string | null;
  /** Language of titles and teacher names. */
  locale?: string;
};

export type BasketResponse = {
  /** In the order asked for. Courses that no longer exist are left out. */
  items: BasketItem[];
  currency: string;
  total: number;
  discount: number;
  payable: number;
  /** null when no code was sent, or the one sent is not valid. */
  coupon: Coupon | null;
};

export type CheckoutRequest = Pick<BasketRequest, "courseIds" | "code">;

export type CheckoutResponse = { orderId: string };
