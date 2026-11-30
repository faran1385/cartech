"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCartReady } from "@/hooks/use-cart-ready";
import { useCartStore } from "@/stores/cart";

type Props = {
  courseId: string;
  basketHref: string;
  labels: { add: string; inBasket: string; added: string };
};

const buttonClass =
  "h-[52px] w-full font-medium md:h-14 md:text-[17px] md:font-bold";

/** Adds the course to the basket, then leads there. Buying needs a login. */
export function BasketButton({ courseId, basketHref, labels }: Props) {
  const ready = useCartReady();
  const inBasket = useCartStore((state) => state.courseIds.includes(courseId));
  const add = useCartStore((state) => state.add);
  const [justAdded, setJustAdded] = useState(false);
  const link = useRef<HTMLDivElement>(null);

  // The pressed button is replaced by a link: keep the keyboard on it.
  useEffect(() => {
    if (justAdded) link.current?.querySelector("a")?.focus();
  }, [justAdded]);

  return (
    <>
      {inBasket ? (
        <div ref={link}>
          <Button href={basketHref} variant="secondary" className={buttonClass}>
            {labels.inBasket}
          </Button>
        </div>
      ) : (
        <Button
          // Waits for the saved basket, which an early click would overwrite.
          disabled={!ready}
          onClick={() => {
            add(courseId);
            setJustAdded(true);
          }}
          className={`${buttonClass} disabled:opacity-100`}
        >
          {labels.add}
        </Button>
      )}
      <p role="status" className="sr-only">
        {justAdded && inBasket ? labels.added : ""}
      </p>
    </>
  );
}
