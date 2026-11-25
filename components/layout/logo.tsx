import Link from "next/link";
import { cn } from "@/lib/cn";
import { localizedHref, type Locale } from "@/lib/i18n/config";

type Props = {
  locale: Locale;
  name: string;
  /** "md" is the desktop header (22px), "sm" the mobile header (20px). */
  size?: "md" | "sm";
  className?: string;
};

/** Brand name with the small blue dot, as in the design. Letter-spacing is dropped for Farsi so letters keep joining. */
export function Logo({ locale, name, size = "md", className }: Props) {
  return (
    <Link
      href={localizedHref(locale)}
      className={cn(
        "flex min-h-11 items-center whitespace-nowrap font-bold ltr:tracking-[-0.03em]",
        size === "md" ? "text-[22px]" : "text-[20px]",
        className,
      )}
    >
      {name}
      <span
        aria-hidden
        className={cn(
          "ms-[3px] rounded-full bg-brand",
          size === "md" ? "mt-2 size-[7px]" : "mt-[7px] size-[6px]",
        )}
      />
    </Link>
  );
}
