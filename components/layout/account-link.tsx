"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useAuthStore } from "@/stores/auth";

type Props = {
  login: { href: string; label: string };
  profile: { href: string; label: string };
};

/** Desktop header: "Log in" for visitors, a profile link for logged in users. */
export function AccountLink({ login, profile }: Props) {
  const user = useAuthStore((state) => state.user);
  const current = usePathname() === profile.href;

  if (user) {
    return (
      <Link
        href={profile.href}
        aria-label={profile.label}
        aria-current={current ? "page" : undefined}
        className={iconButtonClass}
      >
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-full",
            current &&
              "bg-brand-tint text-brand-action ring-2 ring-brand-action",
          )}
        >
          <User className="size-[21px]" strokeWidth={1.75} aria-hidden />
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={login.href}
      className="inline-flex h-11 items-center px-3.5 text-[15px] font-medium text-muted transition-colors hover:text-foreground"
    >
      {login.label}
    </Link>
  );
}
