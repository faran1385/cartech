import { Download, File } from "lucide-react";
import { iconButtonClass } from "@/components/ui/icon-button";
import type { Locale } from "@/lib/i18n/config";
import type { WatchContent } from "@/lib/i18n/server";
import type { LessonFile } from "@/types/watch";

type Props = {
  locale: Locale;
  files: LessonFile[];
  text: WatchContent["lesson"];
};

export function LessonFiles({ locale, files, text }: Props) {
  if (!files.length) return null;
  const size = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "kilobyte",
    maximumFractionDigits: 0,
  });

  return (
    <section
      aria-labelledby="files-title"
      className="flex flex-col gap-3 pt-7 md:gap-3.5 md:pt-9"
    >
      <h2 id="files-title" className="text-base font-bold md:text-[18px]">
        {text.files}
      </h2>
      <ul className="flex max-w-[560px] flex-col gap-2.5">
        {files.map((file) => {
          const label = text.download.replace("{name}", file.name);
          return (
            <li
              key={file.id}
              className="flex min-h-16 items-center gap-3 rounded-lg border border-border py-2.5 ps-3.5 pe-1 md:gap-3.5 md:ps-4 md:pe-2"
            >
              <span className="flex size-10 flex-none items-center justify-center rounded-md bg-surface text-brand-action">
                <File className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span
                  dir="auto"
                  className="text-[15px] font-medium [overflow-wrap:anywhere] md:text-base"
                >
                  {file.name}
                </span>
                <span className="tabular text-[13px] text-muted md:text-[14px]">
                  {text.fileMeta.replace(
                    "{size}",
                    size.format(file.sizeBytes / 1024),
                  )}
                </span>
              </span>
              <a
                href={file.url}
                download={file.name}
                aria-label={label}
                title={label}
                className={iconButtonClass}
              >
                <Download className="size-5" strokeWidth={1.75} aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
