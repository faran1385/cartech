import { Check } from "lucide-react";
import type { ReactNode } from "react";

/** The last step of a drawer: what happened, and a button to leave. */
export function DrawerSuccess({
  message,
  children,
}: {
  message: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-5">
      <span className="flex size-14 items-center justify-center rounded-full bg-success/12 text-success">
        <Check className="size-7" strokeWidth={2} aria-hidden />
      </span>
      <p role="status" className="text-lg leading-normal font-bold">
        {message}
      </p>
      {children}
    </div>
  );
}
