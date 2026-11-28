import { cn } from "@/lib/cn";
import type { CourseCategory } from "@/types/course";

export type CategoryValue = CourseCategory | "all";

const order: CategoryValue[] = [
  "all",
  "engine",
  "electrical",
  "brakes",
  "maintenance",
  "drivetrain",
];

type Props = {
  labels: Record<CategoryValue, string> & { label: string };
  value: CategoryValue;
  onChange: (value: CategoryValue) => void;
};

/** One row that scrolls sideways on phones and wraps on desktop. */
export function CategoryChips({ labels, value, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label={labels.label}
      // The vertical padding keeps focus outlines from being clipped.
      className="-mx-6 -my-1 flex gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {order.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={category === value}
          onClick={() => onChange(category)}
          className={cn(
            "h-11 flex-none cursor-pointer rounded-full border px-[18px] text-[15px] whitespace-nowrap transition-colors",
            category === value
              ? "border-brand-action bg-brand-action font-bold text-on-brand"
              : "border-border bg-background font-medium hover:border-brand",
          )}
        >
          {labels[category]}
        </button>
      ))}
    </div>
  );
}
