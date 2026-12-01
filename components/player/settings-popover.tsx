import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { getDir, type Locale } from "@/lib/i18n/config";

type Props = {
  locale: Locale;
  label: string;
  /** The settings button, which closes the popover itself. */
  trigger: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  /** Overrides its place, for players too small to hold it above the bar. */
  className?: string;
  children: ReactNode;
};

/** Settings above the controls, on players wide enough to hold them. */
export function SettingsPopover({
  locale,
  label,
  trigger,
  onClose,
  className,
  children,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("button")?.focus();
  }, []);

  useEffect(() => {
    const onPress = (event: PointerEvent) => {
      const target = event.target as Node;
      if (ref.current?.contains(target)) return;
      if (trigger.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, [trigger, onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      dir={getDir(locale)}
      data-lenis-prevent
      onKeyDown={(event) => {
        // The player's shortcuts rest while the menu has the focus.
        event.stopPropagation();
        if (event.key !== "Escape") return;
        event.preventDefault();
        onClose();
        trigger.current?.focus();
      }}
      className={cn(
        "absolute right-5 bottom-[88px] z-10 max-h-[calc(100%-104px)] w-[296px] overflow-y-auto overscroll-contain rounded-xl border border-border bg-elevated p-2 text-foreground shadow-menu",
        className,
      )}
    >
      {children}
    </div>
  );
}
