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

type OptionProps = ComponentProps<"div"> & {
  icon?: ReactNode;
  /** Right-hand side in English, left-hand side in Farsi. */
  tail?: ReactNode;
  selected?: boolean;
};

/**
 * The selected look hangs off data-selected, so a scene can pick an option by
 * switching that attribute.
 */
export function ScreenOption({
  children,
  icon,
  tail,
  selected = false,
  className,
  ...props
}: OptionProps) {
  return (
    <div
      {...props}
      data-selected={selected}
      className={cn(
        "group flex min-h-12 items-center gap-3 rounded-lg border border-border bg-background px-3.5 text-[14px] font-medium transition-colors data-[selected=true]:border-brand data-[selected=true]:bg-brand-tint",
        className,
      )}
    >
      {icon && (
        <span className="flex size-[30px] flex-none items-center justify-center rounded-[9px] bg-surface transition-colors group-data-[selected=true]:bg-brand-action group-data-[selected=true]:text-on-brand">
          {icon}
        </span>
      )}
      {children}
      {tail && (
        <span className="ms-auto flex text-muted group-data-[selected=true]:text-brand-action">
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
  ...props
}: ComponentProps<"div"> & { variant?: "primary" | "secondary" }) {
  return (
    <div
      {...props}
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
export function StepProgress({
  done,
  total,
  nextProps,
}: {
  done: number;
  total: number;
  /** Adds a hidden fill to the next segment, for a scene to grow. */
  nextProps?: ComponentProps<"span"> & Record<`data-${string}`, string>;
}) {
  return (
    <div className="flex h-[5px] flex-none gap-1">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "flex-1 overflow-hidden rounded-[3px]",
            index < done ? "bg-brand" : "bg-border",
          )}
        >
          {nextProps && index === done && (
            <span
              {...nextProps}
              className="invisible block h-full bg-brand opacity-0"
            />
          )}
        </span>
      ))}
    </div>
  );
}

export function Bubble({
  from,
  children,
  className,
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
        className,
      )}
    >
      {children}
    </div>
  );
}

/** "Someone is typing", hidden until a scene shows it. */
export function TypingDots({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      {...props}
      className={cn(
        "invisible absolute start-0 flex h-9 items-center gap-1.5 rounded-lg rounded-es-[4px] bg-surface px-3.5 opacity-0",
        className,
      )}
    >
      {[0, 1, 2].map((dot) => (
        <span key={dot} className="size-1.5 rounded-full bg-muted opacity-40" />
      ))}
    </span>
  );
}

export function StatusDot({ className }: { className?: string }) {
  return (
    <span className={cn("size-[7px] rounded-full bg-success", className)} />
  );
}
