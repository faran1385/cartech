/* Small pieces shared by the app screen mockups. */
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function ScreenBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-1">{children}</div>
  );
}

export function ScreenTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn("text-[19px] font-bold ltr:tracking-[-0.02em]", className)}
    >
      {children}
    </span>
  );
}

export function Caption({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("text-[12px] text-muted", className)}>{children}</span>
  );
}

type OptionProps = {
  children: ReactNode;
  icon?: ReactNode;
  /** Right-hand side in English, left-hand side in Farsi. */
  tail?: ReactNode;
  selected?: boolean;
  className?: string;
};

export function ScreenOption({
  children,
  icon,
  tail,
  selected,
  className,
}: OptionProps) {
  return (
    <div
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-lg border border-border bg-background px-3.5 text-[14px] font-medium",
        selected && "border-brand bg-brand-tint",
        className,
      )}
    >
      {icon && (
        <span
          className={cn(
            "flex size-[30px] flex-none items-center justify-center rounded-[9px] bg-surface",
            selected && "bg-brand-action text-on-brand",
          )}
        >
          {icon}
        </span>
      )}
      {children}
      {tail && (
        <span
          className={cn(
            "ms-auto flex text-muted",
            selected && "text-brand-action",
          )}
        >
          {tail}
        </span>
      )}
    </div>
  );
}

export function ScreenButton({
  children,
  variant = "primary",
  className,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-[46px] flex-none items-center justify-center rounded-md text-[14px] font-bold",
        variant === "primary"
          ? "bg-brand-action text-on-brand"
          : "border border-border bg-background font-medium",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Segmented progress bar for the guided steps. */
export function StepProgress({ done, total }: { done: number; total: number }) {
  return (
    <div className="flex h-[5px] flex-none gap-1">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "flex-1 rounded-[3px]",
            index < done ? "bg-brand" : "bg-border",
          )}
        />
      ))}
    </div>
  );
}

export function Bubble({
  from,
  children,
  ...props
}: ComponentProps<"div"> & { from: "user" | "assistant" }) {
  return (
    <div
      {...props}
      className={cn(
        "rounded-lg px-3.5 py-2.5 text-[13.5px] leading-[1.4] rtl:leading-[1.65]",
        from === "user"
          ? "max-w-[84%] self-end rounded-ee-[4px] bg-brand-action text-on-brand"
          : "max-w-[90%] self-start rounded-es-[4px] bg-surface",
      )}
    >
      {children}
    </div>
  );
}

export function StatusDot({ className }: { className?: string }) {
  return (
    <span className={cn("size-[7px] rounded-full bg-success", className)} />
  );
}
