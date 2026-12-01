import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Minus,
  PictureInPicture2,
  Plus,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { localeNames, type Locale } from "@/lib/i18n/config";
import type { WatchContent } from "@/lib/i18n/server";
import type { CaptionSize } from "@/stores/player";

export const RATES = [0.75, 1, 1.25, 1.5, 2];

export const formatRate = (locale: Locale, rate: number) =>
  `${formatNumber(locale, rate)}×`;

type Props = {
  locale: Locale;
  text: WatchContent["player"];
  qualities: number[];
  quality: number;
  onQuality: (height: number) => void;
  captionLangs: Locale[];
  /** null while subtitles are off. */
  captionLang: Locale | null;
  onCaptions: (lang: Locale | null) => void;
  captionSize: CaptionSize;
  onCaptionSize: (size: CaptionSize) => void;
  /** For the phone sheet, which has no buttons of its own for these. */
  extras?: {
    rate: number;
    onRate: (rate: number) => void;
    /** Missing when the player already is the miniplayer. */
    onMiniplayer?: () => void;
    downloadUrl: string | null;
  };
};

const rowClass =
  "flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-start text-base transition-colors hover:bg-surface md:min-h-12 md:text-[15px]";

const stepClass =
  "flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface hover:text-foreground disabled:pointer-events-none disabled:opacity-40";

/** A height such as 720p, in the page's digits. */
function Height({ locale, value }: { locale: Locale; value: number }) {
  return (
    <bdi dir="ltr">
      {new Intl.NumberFormat(locale, { useGrouping: false }).format(value)}p
    </bdi>
  );
}

function Row({
  label,
  value,
  onClick,
}: {
  label: string;
  value: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={rowClass}>
      <span className="flex-1">{label}</span>
      <span className="text-muted">{value}</span>
      <ChevronRight
        className="size-[18px] text-muted rtl:-scale-x-100"
        strokeWidth={1.75}
        aria-hidden
      />
    </button>
  );
}

function Choices<T extends string | number>({
  title,
  back,
  options,
  value,
  onPick,
  onBack,
}: {
  title: string;
  back: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onPick: (value: T) => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        autoFocus
        onClick={onBack}
        className={cn(rowClass, "font-bold")}
      >
        <ChevronLeft
          className="size-[18px] rtl:-scale-x-100"
          strokeWidth={2}
          aria-hidden
        />
        <span className="sr-only">{back}: </span>
        {title}
      </button>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => {
            onPick(option.value);
            onBack();
          }}
          className={cn(
            rowClass,
            option.value === value && "font-medium text-brand-action",
          )}
        >
          <span className="flex-1">{option.label}</span>
          <Check
            className={cn("size-[18px]", option.value !== value && "invisible")}
            strokeWidth={2.25}
            aria-hidden
          />
        </button>
      ))}
    </div>
  );
}

/** What is inside the settings popover and the phone sheet. */
export function SettingsPanel({
  locale,
  text,
  qualities,
  quality,
  onQuality,
  captionLangs,
  captionLang,
  onCaptions,
  captionSize,
  onCaptionSize,
  extras,
}: Props) {
  const [view, setView] = useState<"main" | "quality" | "subtitles">("main");

  if (view === "quality") {
    return (
      <Choices
        title={text.quality}
        back={text.back}
        options={qualities.map((height) => ({
          value: height,
          label: <Height locale={locale} value={height} />,
        }))}
        value={quality}
        onPick={onQuality}
        onBack={() => setView("main")}
      />
    );
  }
  if (view === "subtitles") {
    return (
      <Choices<Locale | "off">
        title={text.subtitles}
        back={text.back}
        options={[
          { value: "off", label: text.off },
          ...captionLangs.map((lang) => ({
            value: lang,
            label: <span lang={lang}>{localeNames[lang]}</span>,
          })),
        ]}
        value={captionLang ?? "off"}
        onPick={(value) => onCaptions(value === "off" ? null : value)}
        onBack={() => setView("main")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {extras && (
        <div className="mb-2 flex flex-col gap-2.5 border-b border-border px-3 pt-1 pb-4">
          <span className="text-[14px] text-muted">{text.speed}</span>
          <div role="group" aria-label={text.speed} className="flex gap-2">
            {RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                aria-pressed={rate === extras.rate}
                onClick={() => extras.onRate(rate)}
                className="tabular h-11 flex-1 cursor-pointer rounded-md border border-border text-[15px] font-medium aria-pressed:border-brand-action aria-pressed:bg-brand-tint aria-pressed:font-bold aria-pressed:text-brand-action"
              >
                <bdi dir="ltr">{formatRate(locale, rate)}</bdi>
              </button>
            ))}
          </div>
        </div>
      )}
      <Row
        label={text.quality}
        value={<Height locale={locale} value={quality} />}
        onClick={() => setView("quality")}
      />
      <Row
        label={text.subtitles}
        value={captionLang ? localeNames[captionLang] : text.off}
        onClick={() => setView("subtitles")}
      />
      <div className="flex min-h-[52px] items-center gap-1 ps-3 text-base md:text-[15px]">
        <span className="flex-1">{text.textSize}</span>
        <button
          type="button"
          aria-label={text.smaller}
          disabled={captionSize === 0}
          onClick={() => onCaptionSize((captionSize - 1) as CaptionSize)}
          className={stepClass}
        >
          <Minus className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </button>
        <span aria-live="polite" className="min-w-14 text-center text-muted">
          {text.sizes[captionSize]}
        </span>
        <button
          type="button"
          aria-label={text.larger}
          disabled={captionSize === 2}
          onClick={() => onCaptionSize((captionSize + 1) as CaptionSize)}
          className={stepClass}
        >
          <Plus className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      {extras?.onMiniplayer && (
        <button
          type="button"
          onClick={extras.onMiniplayer}
          className={cn(rowClass, "border-t border-border")}
        >
          <PictureInPicture2
            className="size-5"
            strokeWidth={1.75}
            aria-hidden
          />
          {text.miniplayer}
        </button>
      )}
      {extras?.downloadUrl && (
        <a href={extras.downloadUrl} download className={rowClass}>
          <Download className="size-5" strokeWidth={1.75} aria-hidden />
          {text.download}
        </a>
      )}
    </div>
  );
}
