import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

/** Message under a field. Announced as soon as it appears. */
export function FieldError({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-2 text-sm leading-[1.45]"
    >
      <CircleAlert
        className="mt-0.5 size-4 flex-none text-error"
        strokeWidth={1.75}
        aria-hidden
      />
      <span>{children}</span>
    </p>
  );
}
