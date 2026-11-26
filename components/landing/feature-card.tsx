import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ScreenWindow } from "./screen-window";

type Props = {
  title: string;
  body: string;
  /** Background: plain surface or the blue tint. */
  tone?: "surface" | "tint";
  windowClassName?: string;
  children: ReactNode;
};

export function FeatureCard({
  title,
  body,
  tone = "surface",
  windowClassName,
  children,
}: Props) {
  return (
    <article
      className={cn(
        "flex flex-col gap-5 overflow-hidden rounded-3xl px-5 pt-5 md:min-w-0 md:flex-[1_1_480px] md:gap-7 md:rounded-[28px] md:px-10 md:pt-10",
        tone === "surface" ? "bg-surface" : "bg-brand-tint",
      )}
    >
      <div className="flex max-w-[420px] flex-col gap-2">
        <h3 className="text-[18px] leading-[1.25] font-bold ltr:tracking-[-0.01em] rtl:leading-[1.5] md:text-[28px] md:leading-[1.1] md:ltr:tracking-[-0.03em] md:rtl:leading-[1.4]">
          {title}
        </h3>
        <p className="text-[15px] leading-normal text-muted rtl:leading-[1.85] md:text-[16px]">
          {body}
        </p>
      </div>
      <ScreenWindow className={windowClassName}>{children}</ScreenWindow>
    </article>
  );
}
