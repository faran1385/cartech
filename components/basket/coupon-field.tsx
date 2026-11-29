"use client";

import { CircleCheck } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  fieldBoxClass,
  fieldErrorClass,
  fieldIdleClass,
  fieldInputClass,
  fieldLabelClass,
} from "@/components/ui/field";
import { FieldError } from "@/components/ui/field-error";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { BasketContent } from "@/lib/i18n/server";
import type { Coupon } from "@/types/basket";

type Props = {
  locale: Locale;
  /** The code last applied, valid or not. */
  code: string | null;
  /** The server's answer for that code. */
  coupon: Coupon | null;
  /** The answer is still on the way. */
  checking: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
  text: BasketContent["coupon"];
};

/** Discount code: a field, or the applied code with a way to take it off. */
export function CouponField({
  locale,
  code,
  coupon,
  checking,
  onApply,
  onRemove,
  text,
}: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const [draft, setDraft] = useState(code ?? "");
  const applied = coupon && coupon.code === code ? coupon : null;
  // The message goes away as soon as the code is edited.
  const invalid =
    !checking && !applied && !!code && draft.trim().toUpperCase() === code;

  function submit(event: FormEvent) {
    event.preventDefault();
    const wanted = draft.trim().toUpperCase();
    if (!wanted) return;
    setDraft(wanted);
    onApply(wanted);
  }

  if (applied) {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-md bg-surface py-2 ps-4 pe-2"
      >
        <CircleCheck
          className="size-5 flex-none text-success"
          strokeWidth={1.75}
          aria-hidden
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span dir="ltr" className="self-start text-[15px] font-bold">
            {applied.code}
          </span>
          <span className="text-[14px] text-muted">
            {text.applied.replace(
              "{percent}",
              formatNumber(locale, applied.percent),
            )}
          </span>
        </span>
        <button
          type="button"
          aria-label={text.removeLabel}
          onClick={() => {
            setDraft("");
            onRemove();
          }}
          className="h-11 rounded-[10px] px-3 text-[15px] font-medium text-muted transition-colors hover:bg-background hover:text-foreground"
        >
          {text.remove}
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClass}>
        {text.label}
      </label>
      <div className="flex gap-2">
        <div
          className={cn(
            "flex-1",
            fieldBoxClass,
            invalid ? fieldErrorClass : fieldIdleClass,
          )}
        >
          <input
            id={id}
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={text.placeholder}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="done"
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            className={cn(fieldInputClass, "h-[46px]")}
          />
        </div>
        <Button
          type="submit"
          variant="secondary"
          disabled={checking && !!code}
          className="h-12 flex-none px-[18px] text-[15px] font-bold"
        >
          {text.apply}
        </Button>
      </div>
      <span role="status" className="sr-only">
        {checking && code ? text.applying : ""}
      </span>
      {invalid && <FieldError id={errorId}>{text.invalid}</FieldError>}
    </form>
  );
}
