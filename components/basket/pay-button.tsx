import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { returnToBasketAfterLogin } from "@/lib/auth/return-path";
import { cn } from "@/lib/cn";
import type { BasketContent } from "@/lib/i18n/server";

export type PayAction = {
  /** Set for a visitor, who has to log in first. */
  loginHref: string | null;
  /** The price on screen is out of date. */
  disabled: boolean;
  pending: boolean;
  onPay: () => void;
};

type Props = PayAction & {
  text: BasketContent["pay"];
  className?: string;
};

const payClass = "h-auto min-h-[52px] py-2 font-bold whitespace-normal";

/** "Pay" for a member, "Log in to pay" for a visitor. */
export function PayButton({
  loginHref,
  disabled,
  pending,
  onPay,
  text,
  className,
}: Props) {
  if (loginHref) {
    return (
      <Button
        href={loginHref}
        onClick={returnToBasketAfterLogin}
        className={cn(payClass, "text-center", className)}
      >
        {text.visitor}
      </Button>
    );
  }

  return (
    <Button
      onClick={onPay}
      disabled={disabled || pending}
      aria-busy={pending}
      className={cn(payClass, className)}
    >
      {pending && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {pending ? text.pending : text.member}
    </Button>
  );
}
