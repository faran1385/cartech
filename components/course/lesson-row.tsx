import {
  Circle,
  CircleCheck,
  ClipboardCheck,
  Lock,
  Paperclip,
  Play,
  SquarePlay,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatClock, formatCount, formatPercent } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { CurriculumItem } from "@/types/course-detail";

export type LessonState =
  | { kind: "preview" }
  | { kind: "locked" }
  | { kind: "done" }
  | { kind: "watching"; percent: number }
  | { kind: "todo" };

type Props = {
  locale: Locale;
  item: CurriculumItem;
  state: LessonState;
  /** Where the row leads; not used while it is locked. */
  href: string;
  /** The lesson on screen, on the watch page. */
  current?: boolean;
  text: CourseContent["curriculum"];
};

function Status({
  locale,
  state,
  text,
}: Pick<Props, "locale" | "state" | "text">) {
  const icon = { className: "size-[22px]", "aria-hidden": true } as const;

  switch (state.kind) {
    case "preview":
      return (
        <span className="flex h-7 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold text-brand-action">
          <Play className="size-3 fill-current" strokeWidth={0} aria-hidden />
          {text.preview}
        </span>
      );
    case "locked":
      return (
        <>
          <Lock {...icon} className="size-5 text-muted" strokeWidth={1.75} />
          <span className="sr-only">{text.locked}</span>
        </>
      );
    case "done":
      return (
        <>
          <CircleCheck
            {...icon}
            className="size-[22px] text-success"
            strokeWidth={1.75}
          />
          <span className="sr-only">{text.completed}</span>
        </>
      );
    case "watching": {
      const percent = formatPercent(locale, state.percent);
      return (
        <>
          <span
            aria-hidden
            className="tabular text-[14px] font-bold text-brand-action"
          >
            {percent}
          </span>
          <span className="sr-only">
            {text.watched.replace("{percent}", percent)}
          </span>
        </>
      );
    }
    case "todo":
      return (
        <>
          <Circle
            {...icon}
            className="size-[22px] text-muted"
            strokeWidth={1.5}
          />
          <span className="sr-only">{text.notStarted}</span>
        </>
      );
  }
}

/** A video, quiz or exam in the curriculum. A link once it can be opened. */
export function LessonRow({ locale, item, state, href, current, text }: Props) {
  const Icon = item.kind === "video" ? SquarePlay : ClipboardCheck;
  const rowClass = cn(
    "group flex min-h-[68px] items-center gap-3 border-t border-border bg-background px-4 py-3 md:gap-4 md:px-5",
    current && "bg-brand-tint",
  );

  const content = (
    <>
      <span
        className={cn(
          "flex size-10 flex-none items-center justify-center rounded-md",
          current
            ? "bg-brand-action text-on-brand"
            : "bg-surface text-brand-action group-[a]:group-hover:bg-background",
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5 md:gap-[3px]">
        <span className="leading-[1.3] font-medium rtl:leading-[1.7] md:text-base">
          {item.title}
        </span>
        <span className="tabular flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-muted md:gap-x-4 md:text-[14px]">
          {item.kind === "video" ? (
            <>
              <bdi dir="ltr">{formatClock(locale, item.durationSeconds)}</bdi>
              {item.filesCount > 0 && (
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <Paperclip
                    className="size-3.5"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  {formatCount(locale, text.files, item.filesCount)}
                </span>
              )}
            </>
          ) : (
            <span>
              {item.kind === "quiz"
                ? formatCount(locale, text.quiz, item.questionsCount)
                : text.exam}
            </span>
          )}
        </span>
      </span>
      <span className="ms-auto flex flex-none items-center">
        <Status locale={locale} state={state} text={text} />
      </span>
    </>
  );

  return state.kind === "locked" ? (
    <div aria-current={current ? "true" : undefined} className={rowClass}>
      {content}
    </div>
  ) : (
    <Link
      href={href}
      // The exam page is not built yet.
      prefetch={item.kind === "video" ? undefined : false}
      aria-current={current ? "true" : undefined}
      className={cn(
        rowClass,
        "transition-colors focus-visible:-outline-offset-2",
        !current && "hover:bg-surface",
      )}
    >
      {content}
    </Link>
  );
}
