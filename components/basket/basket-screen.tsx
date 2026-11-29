"use client";

import { ChevronLeft, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { useBasketQuote } from "@/hooks/use-basket-quote";
import { useCartReady } from "@/hooks/use-cart-ready";
import { useSubmit } from "@/hooks/use-submit";
import { formatCount } from "@/lib/format";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { BasketContent } from "@/lib/i18n/server";
import { checkout } from "@/services/basket";
import { useAuthStore } from "@/stores/auth";
import { useCartStore } from "@/stores/cart";
import { basketGridClass } from "./basket-grid";
import { BasketRow } from "./basket-row";
import { BasketSkeleton } from "./basket-skeleton";
import { CouponField } from "./coupon-field";
import { EmptyBasket } from "./empty-basket";
import { OrderSummary } from "./order-summary";
import { PayBar } from "./pay-bar";
import type { PayAction } from "./pay-button";
import { PriceTotals } from "./price-totals";

type Props = {
  locale: Locale;
  text: BasketContent;
  /** Mock only: courses that ?demo=filled puts in an empty basket. */
  demoCourseIds: string[];
};

/** The whole basket. It lives in the browser, so it renders there. */
export function BasketScreen({ locale, text, demoCourseIds }: Props) {
  const ready = useCartReady();
  const courseIds = useCartStore((state) => state.courseIds);
  const code = useCartStore((state) => state.couponCode);
  const setCoupon = useCartStore((state) => state.setCoupon);
  const add = useCartStore((state) => state.add);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);
  const member = useAuthStore((state) => state.user !== null);
  const quote = useBasketQuote(locale, courseIds, code, ready);
  const payment = useSubmit();
  const [orderId, setOrderId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const emptyTitle = useRef<HTMLHeadingElement>(null);
  /** The position of the row just removed, until focus has moved on. */
  const removedAt = useRef<number | null>(null);

  // Mock only, until the course page can add to the basket.
  useEffect(() => {
    if (!ready || useCartStore.getState().courseIds.length > 0) return;
    const demo = new URLSearchParams(window.location.search).get("demo");
    if (demo === "filled") demoCourseIds.forEach(add);
  }, [ready, add, demoCourseIds]);

  // A removed row takes the focus with it: hand it to the next one.
  useEffect(() => {
    const index = removedAt.current;
    if (index === null) return;
    removedAt.current = null;
    const buttons =
      list.current?.querySelectorAll<HTMLButtonElement>("[data-remove]");
    if (buttons?.length) buttons[Math.min(index, buttons.length - 1)].focus();
    else emptyTitle.current?.focus();
  }, [courseIds]);

  // Drop saved courses that no longer exist, so the header count is right.
  const { data, stale, failed } = quote;
  useEffect(() => {
    // Only trust an answer to the current request: a failed one keeps old data.
    if (stale || failed || !data) return;
    const known = new Set(data.items.map((item) => item.id));
    useCartStore
      .getState()
      .courseIds.filter((id) => !known.has(id))
      .forEach(remove);
  }, [stale, failed, data, remove]);

  // Next keeps a left page's state: the receipt must not greet the next visit.
  useEffect(() => () => setOrderId(null), []);

  // Removed rows go at once, without waiting for the new price.
  const items = data?.items.filter((item) => courseIds.includes(item.id)) ?? [];
  const count = courseIds.length;
  const filled = ready && count > 0;

  const pay: PayAction = {
    loginHref: member ? null : localizedHref(locale, "/login"),
    disabled: stale || failed,
    pending: payment.pending,
    onPay: () =>
      void payment.run(async () => {
        const order = await checkout({ courseIds, code });
        setOrderId(order.orderId);
        clear();
      }),
  };
  const payFailed = payment.failure !== null;
  const coursesHref = localizedHref(locale, "/courses");

  function body() {
    if (!ready) return <BasketSkeleton label={text.loading} />;

    if (count === 0) {
      return orderId ? (
        <EmptyState
          icon={CircleCheck}
          title={text.paid.title}
          action={{
            href: localizedHref(locale, "/profile"),
            label: text.paid.action,
          }}
        >
          {text.paid.text.replace("{order}", () => orderId)}
        </EmptyState>
      ) : (
        <EmptyBasket
          href={coursesHref}
          text={text.empty}
          titleRef={emptyTitle}
        />
      );
    }

    // Nothing to show yet: the first answer is loading or did not arrive.
    if (!data || items.length === 0) {
      return failed ? (
        <div className="flex max-w-[520px] flex-col items-start gap-4">
          <h2 className="text-xl font-bold">{text.error.title}</h2>
          <p className="text-muted">{text.error.text}</p>
          <Button onClick={quote.retry}>{text.error.retry}</Button>
        </div>
      ) : (
        <BasketSkeleton label={text.loading} rows={Math.min(count, 4)} />
      );
    }

    return (
      <div className={basketGridClass}>
        <section aria-label={text.list.label} className="min-w-0">
          <ul
            ref={list}
            className="overflow-hidden rounded-[20px] border border-border"
          >
            {items.map((item, index) => (
              <BasketRow
                key={item.id}
                locale={locale}
                item={item}
                text={text.list}
                onRemove={() => {
                  removedAt.current = index;
                  setAnnouncement(text.list.removed);
                  remove(item.id);
                }}
              />
            ))}
          </ul>
          <Link
            href={coursesHref}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-muted transition-colors hover:text-foreground"
          >
            <ChevronLeft
              className="size-[18px] rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden
            />
            {text.list.browse}
          </Link>
        </section>

        <div className="flex flex-col gap-4 min-[981px]:sticky min-[981px]:top-[calc(var(--header-height)+24px)]">
          {failed && (
            <div className="flex flex-col items-start gap-2">
              <Alert>{text.error.update}</Alert>
              <Button variant="secondary" onClick={quote.retry}>
                {text.error.retry}
              </Button>
            </div>
          )}
          <OrderSummary
            coupon={
              <CouponField
                locale={locale}
                code={code}
                coupon={data.coupon}
                checking={stale}
                onApply={(wanted) => {
                  // The same code again after a failed request: ask again.
                  if (wanted === code && failed) quote.retry();
                  setCoupon(wanted);
                }}
                onRemove={() => setCoupon(null)}
                text={text.coupon}
              />
            }
            totals={
              <PriceTotals
                locale={locale}
                quote={data}
                stale={stale}
                text={text.summary}
              />
            }
            pay={pay}
            payFailed={payFailed}
            text={text}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <Container className="pb-12 leading-[normal] md:pb-24">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 pt-5 pb-6 md:pt-10 md:pb-9">
          <h1 className="text-[28px] leading-[1.05] font-bold ltr:tracking-[-0.04em] rtl:leading-[1.4] md:text-[clamp(34px,4.4vw,60px)]">
            {text.title}
          </h1>
          {filled && (
            <span className="tabular text-[18px] text-muted">
              {formatCount(locale, text.count, count)}
            </span>
          )}
        </div>
        <span role="status" className="sr-only">
          {announcement}
        </span>
        {/* Room for the list, so the footer does not jump when it arrives. */}
        <div className="min-h-[420px]">{body()}</div>
      </Container>
      {filled && data && items.length > 0 && (
        <PayBar
          locale={locale}
          quote={data}
          pay={pay}
          payFailed={payFailed}
          text={text}
        />
      )}
    </>
  );
}
