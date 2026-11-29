import { Award, Wrench } from "lucide-react";
import type { Ref } from "react";
import { cn } from "@/lib/cn";
import { getDir, type Locale } from "@/lib/i18n/config";
import type { CertificateContent } from "@/lib/i18n/server";

/** Everything printed on one certificate, in one language. */
export type SheetData = CertificateContent["sheet"] & {
  name: string;
  course: string;
  date: string;
};

type Props = { lang: Locale; data: SheetData; ref?: Ref<HTMLElement> };

const roboto = "var(--font-roboto)";
const vazirmatn = "var(--font-vazirmatn)";

/** Farsi sits lower and taller, and its letters must not be spaced apart. */
const type = {
  en: {
    font: `${roboto}, ${vazirmatn}, sans-serif`,
    brand: "tracking-[-0.02em]",
    heading: "leading-[1.2]",
    line: "leading-[1.3]",
    name: "mt-[1.4cqw] leading-[1.15] tracking-[-0.03em]",
    nameSize: "text-[5.7cqw]",
    completed: "mt-[2.1cqw]",
    course: "mt-[1.1cqw] text-[3.56cqw] leading-[1.2] tracking-[-0.02em]",
  },
  fa: {
    font: `${vazirmatn}, ${roboto}, sans-serif`,
    brand: "",
    heading: "leading-[1.4]",
    line: "leading-[1.5]",
    name: "mt-[1.2cqw] leading-[1.35]",
    nameSize: "text-[5.2cqw]",
    completed: "mt-[1.8cqw]",
    course: "mt-[0.9cqw] text-[3.4cqw] leading-[1.4]",
  },
} satisfies Record<Locale, Record<string, string>>;

/**
 * A name is never cut, so a long one is set smaller to stay clear of the
 * signature line.
 */
function longNameSize(name: string) {
  if (name.length > 90) return "text-[3.2cqw]";
  if (name.length > 48) return "text-[4.2cqw]";
}

const value =
  "flex h-[3.4cqw] items-end border-b-[length:max(1px,0.1cqw)] border-foreground pb-[0.7cqw] leading-[1.1]";
const caption = "mt-[0.8cqw] text-[1.25cqw] leading-[1.3] text-muted";

/**
 * The certificate itself: A4 landscape, measured in container units so it
 * looks the same at any width. The page, the printout and the downloaded files
 * all come from this markup (lib/certificate/paint.ts draws it to a canvas, so
 * a new kind of decoration may need support there).
 */
export function CertificateSheet({ lang, data, ref }: Props) {
  const style = type[lang];

  return (
    <article
      ref={ref}
      lang={lang}
      dir={getDir(lang)}
      style={{ fontFamily: style.font }}
      className="@container relative aspect-[1123/794] w-full overflow-hidden bg-background text-foreground [print-color-adjust:exact]"
    >
      <div className="absolute inset-[2.2cqw] rounded-[1.6cqw] border-[length:max(1px,0.12cqw)] border-border" />

      <div className="absolute inset-0 flex flex-col items-center px-[8.5cqw] pt-[8.5cqw] text-center">
        <p className="flex items-center gap-[1.05cqw]">
          <span className="flex size-[3.56cqw] items-center justify-center rounded-[0.9cqw] bg-brand-action text-on-brand">
            <Wrench className="size-[2cqw]" strokeWidth={1.75} aria-hidden />
          </span>
          <span
            className={cn("text-[2.14cqw] leading-none font-bold", style.brand)}
          >
            {data.brand}
          </span>
        </p>
        <p
          className={cn(
            "mt-[5cqw] text-[1.6cqw] font-medium text-brand-action",
            style.heading,
          )}
        >
          {data.heading}
        </p>
        <p className={cn("mt-[2.5cqw] text-[1.78cqw] text-muted", style.line)}>
          {data.certifies}
        </p>
        <p
          dir="auto"
          className={cn(
            "max-w-full font-bold text-balance wrap-anywhere",
            longNameSize(data.name) ?? style.nameSize,
            style.name,
          )}
        >
          {data.name}
        </p>
        <p
          className={cn(
            "text-[1.78cqw] text-muted",
            style.line,
            style.completed,
          )}
        >
          {data.completed}
        </p>
        <p
          className={cn(
            "max-w-full font-bold text-balance text-brand-action wrap-anywhere",
            style.course,
          )}
        >
          {data.course}
        </p>
      </div>

      <div className="absolute inset-x-[8.5cqw] bottom-[5.8cqw] grid grid-cols-[1fr_auto_1fr] items-end gap-x-[3cqw]">
        <div className="w-[21.4cqw]">
          <p className={cn(value, "text-[1.78cqw] font-medium")}>{data.date}</p>
          <p className={caption}>{data.dateLabel}</p>
        </div>
        <span
          role="img"
          aria-label={data.seal}
          className="flex size-[8.9cqw] items-center justify-center rounded-full border-[length:max(1px,0.13cqw)] border-brand-action"
        >
          <span className="flex size-[7.2cqw] items-center justify-center rounded-full bg-brand-tint text-brand-action">
            <Award className="size-[3.6cqw]" strokeWidth={1.5} aria-hidden />
          </span>
        </span>
        <div className="w-[21.4cqw] justify-self-end">
          <p
            className={cn(
              value,
              "text-[1.6cqw] leading-[1.1] text-muted italic",
            )}
          >
            {data.signature}
          </p>
          <p className={caption}>{data.signer}</p>
        </div>
      </div>
    </article>
  );
}
