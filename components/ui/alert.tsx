import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

/** Tinted banner for an error that concerns the whole form. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg bg-error/10 px-4 py-3.5 text-[15px] leading-[1.45]"
    >
      <CircleAlert
        className="mt-px size-5 flex-none text-error"
        strokeWidth={1.75}
        aria-hidden
      />
      <span>{children}</span>
    </div>
  );
}
