import mock from "@/mocks/basket.json";
import type { BasketRequest, BasketResponse } from "@/types/basket";
import { queryCourses } from "./courses";

/**
 * Prices a basket. Used by the mock route handlers (app/api/basket): the
 * client only sends ids and a code, so it never decides what something costs.
 */
export function quoteBasket({
  courseIds,
  code,
  locale = "en",
}: BasketRequest): BasketResponse {
  const catalog = new Map(
    queryCourses({ locale, pageSize: Number.MAX_SAFE_INTEGER }).items.map(
      (course) => [course.id, course],
    ),
  );

  const items = [...new Set(courseIds)].flatMap((id) => {
    const course = catalog.get(id);
    if (!course) return [];
    const {
      slug,
      title,
      teacher,
      price,
      currency,
      artwork,
      sessionsCount,
      durationMinutes,
    } = course;
    return [
      {
        id,
        slug,
        title,
        teacher,
        price,
        currency,
        artwork,
        sessionsCount,
        durationMinutes,
      },
    ];
  });

  const wanted = code?.trim().toUpperCase();
  const coupon = mock.coupons.find((item) => item.code === wanted) ?? null;
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const discount = coupon ? Math.round((total * coupon.percent) / 100) : 0;

  return {
    items,
    currency: items[0]?.currency ?? "USD",
    total,
    discount,
    payable: total - discount,
    coupon,
  };
}

/** The request body, or null when it is not a basket. */
export async function readBasketRequest(
  request: Request,
): Promise<BasketRequest | null> {
  const body = (await request.json().catch(() => null)) as Partial<
    Record<keyof BasketRequest, unknown>
  > | null;
  const ids = body?.courseIds;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    return null;
  }

  return {
    courseIds: ids,
    code: typeof body?.code === "string" ? body.code : null,
    locale: typeof body?.locale === "string" ? body.locale : undefined,
  };
}
