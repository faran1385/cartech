import type { LucideIcon } from "lucide-react";
import type { Ref } from "react";
import { cn } from "@/lib/cn";

const toolClass =
  "flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-background hover:text-foreground aria-pressed:bg-background aria-pressed:text-brand-action";

type Props = {
  label: string;
  icon: LucideIcon;
  pressed?: boolean;
  /** For icons that point to where text starts. */
  mirrored?: boolean;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
};

/** One button of the editor's toolbar. */
export function Tool({
  label,
  icon: Icon,
  pressed,
  mirrored,
  ref,
  onClick,
}: Props) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // The text keeps its selection while the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={toolClass}
    >
      <Icon
        className={cn("size-[19px]", mirrored && "rtl:-scale-x-100")}
        strokeWidth={1.75}
        aria-hidden
      />
    </button>
  );
}
