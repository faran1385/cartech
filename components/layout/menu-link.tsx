"use client";

import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  href: string;
  icon: LucideIcon;
  label: string;
  /** Overrides the spoken name, for rows whose badge carries meaning. */
  ariaLabel?: string;
  badge?: ReactNode;
  onClick?: () => void;
};

/** A full-width navigation row in the mobile menu. */
export function MenuLink({
  href,
  icon: Icon,
  label,
  ariaLabel,
  badge,
  onClick,
}: Props) {
  const active = usePathname() === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-14 items-center gap-3.5 rounded-md px-3 text-base font-medium transition-colors hover:bg-surface active:bg-surface",
        active && "bg-brand-tint text-brand-action",
      )}
    >
      <Icon className="size-[22px] shrink-0" strokeWidth={1.75} aria-hidden />
      <span className="me-auto">{label}</span>
      {badge}
      <ChevronRight
        className="size-[18px] shrink-0 text-muted rtl:-scale-x-100"
        strokeWidth={1.75}
        aria-hidden
      />
    </Link>
  );
}
