import { cn } from "@/lib/cn";

type Props = {
  number: string;
  label: string;
  answered: boolean;
  current: boolean;
  /** The round buttons of the phone strip are a little smaller. */
  small?: boolean;
  onGo: () => void;
};

/** A numbered button that jumps to a question and shows if it is answered. */
export function QuestionButton({
  number,
  label,
  answered,
  current,
  small,
  onGo,
}: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? "step" : undefined}
      onClick={onGo}
      className={cn(
        "tabular flex-none cursor-pointer rounded-md border bg-background text-base font-medium transition-colors hover:bg-surface",
        small ? "size-11" : "size-12",
        answered && "bg-brand-tint font-bold text-brand-action",
        answered && !current && "border-transparent hover:bg-brand-tint",
        current ? "border-2 border-brand-action" : !answered && "border-border",
      )}
    >
      {number}
    </button>
  );
}
