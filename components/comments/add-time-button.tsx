import { Clock } from "lucide-react";
import { formatClock } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { usePlaybackStore } from "@/stores/playback";

type Props = {
  locale: Locale;
  /** "Add time {time}" */
  label: string;
  onAdd: (time: string) => void;
};

/** Writes the video's current time into the comment. */
export function AddTimeButton({ locale, label, onAdd }: Props) {
  const seconds = usePlaybackStore((state) => state.time);
  const time = formatClock(locale, seconds);

  return (
    <button
      type="button"
      // The text keeps its caret while the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onAdd(time)}
      className="tabular flex h-11 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 text-[15px] font-medium transition-colors hover:bg-background"
    >
      <Clock
        className="size-[18px] text-brand-action"
        strokeWidth={1.75}
        aria-hidden
      />
      {label.replace("{time}", time)}
    </button>
  );
}
