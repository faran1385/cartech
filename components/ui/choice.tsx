import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = Omit<ComponentProps<"input">, "type"> & {
  type: "checkbox" | "radio";
  label: ReactNode;
};

const controlClass =
  "peer size-[22px] cursor-pointer appearance-none border-[1.5px] border-muted/60 bg-background transition-[background-color,border-color,border-width] duration-200 group-hover:border-brand";

/**
 * A checkbox or radio button with its label; the whole row is the target.
 * The native input is restyled, so forms, Reset and the keyboard just work.
 */
export function Choice({ type, label, className, ...props }: Props) {
  return (
    <label
      className={cn(
        "group flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-3 text-[15px] transition-colors hover:bg-surface has-checked:font-medium",
        className,
      )}
    >
      <span className="relative flex flex-none">
        <input
          type={type}
          className={cn(
            controlClass,
            type === "checkbox"
              ? "rounded-[7px] checked:border-brand-action checked:bg-brand-action"
              : // The thick border leaves a dot in the middle.
                "rounded-full checked:border-[7px] checked:border-brand-action",
          )}
          {...props}
        />
        {type === "checkbox" && (
          <Check
            className="pointer-events-none absolute inset-0 m-auto size-3.5 scale-50 text-on-brand opacity-0 transition-[opacity,scale] duration-200 peer-checked:scale-100 peer-checked:opacity-100"
            strokeWidth={3.5}
            aria-hidden
          />
        )}
      </span>
      {label}
    </label>
  );
}
