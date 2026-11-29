"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import {
  fieldBoxClass,
  fieldErrorClass,
  fieldIdleClass,
  fieldInputClass,
  fieldLabelClass,
} from "./field";
import { FieldError } from "./field-error";

type Props = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  error?: ReactNode;
  /** Marks the field red when the message is shown elsewhere. */
  invalid?: boolean;
  /** A control inside the field's end edge, such as "show password". */
  trailing?: ReactNode;
};

/** Labelled input with its error message. */
export function TextField({
  label,
  error,
  invalid = !!error,
  trailing,
  className,
  ...props
}: Props) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <div
        className={cn(
          "relative",
          fieldBoxClass,
          invalid ? fieldErrorClass : fieldIdleClass,
        )}
      >
        <input
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(fieldInputClass, className)}
          {...props}
        />
        {trailing}
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
