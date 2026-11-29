import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";

type Props = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  action?: { href: string; label: string };
  /** "h1" when the panel is all there is on the page. */
  titleAs?: "h1" | "h2";
};

/** Tinted panel for a section that has nothing in it yet. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  titleAs: Title = "h2",
}: Props) {
  return (
    <div className="flex flex-col items-center gap-3.5 rounded-3xl bg-surface px-6 py-12 text-center md:gap-4 md:py-[clamp(48px,7vw,88px)]">
      <span className="flex size-16 items-center justify-center rounded-xl border border-border bg-background text-brand-action md:size-[72px] md:rounded-[20px]">
        <Icon
          className="size-[30px] md:size-[34px]"
          strokeWidth={1.5}
          aria-hidden
        />
      </span>
      <Title className="text-[22px] leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5] md:text-2xl">
        {title}
      </Title>
      <p className="max-w-[440px] leading-[1.55] text-muted rtl:leading-[1.85] md:text-base">
        {children}
      </p>
      {action && (
        <Button
          href={action.href}
          className="mt-2 h-12 w-full font-bold md:w-auto"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
