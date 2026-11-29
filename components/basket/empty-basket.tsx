import { ShoppingBasket } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import type { BasketContent } from "@/lib/i18n/server";

type Props = {
  href: string;
  text: BasketContent["empty"];
  /** Takes focus when the last course is removed. */
  titleRef?: Ref<HTMLHeadingElement>;
};

export function EmptyBasket({ href, text, titleRef }: Props) {
  return (
    <section className="flex max-w-[520px] flex-col items-start gap-6 pt-2">
      <span className="flex size-24 items-center justify-center rounded-[28px] bg-surface text-brand-action">
        <ShoppingBasket className="size-11" strokeWidth={1.5} aria-hidden />
      </span>
      <div className="flex flex-col gap-3">
        <h2
          ref={titleRef}
          tabIndex={-1}
          className="text-[clamp(24px,3vw,36px)] leading-[1.15] font-bold outline-none ltr:tracking-[-0.03em] rtl:leading-[1.5]"
        >
          {text.title}
        </h2>
        <p className="text-[17px] leading-[1.6] text-muted rtl:leading-[1.85]">
          {text.text}
        </p>
      </div>
      <Button href={href} className="h-[52px] px-6 font-bold">
        {text.action}
      </Button>
    </section>
  );
}
