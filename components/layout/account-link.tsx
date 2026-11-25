"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useAuthStore } from "@/stores/auth";

type Props = {
  login: { href: string; label: string };
  profile: { href: string; label: string };
  /** "bar" is the desktop header; "menu" is the row inside the mobile menu panel. */
  variant?: "bar" | "menu";
};

/** "Log in" for visitors, a profile link for logged in users. */
export function AccountLink({ login, profile, variant = "bar" }: Props) {
  const user = useAuthStore((state) => state.user);

  if (variant === "menu") {
    const link = user ? profile : login;
    return (
      <Link
        href={link.href}
        className="me-auto flex h-11 items-center pe-4 text-[17px] font-medium text-brand-action"
      >
        {link.label}
      </Link>
    );
  }

  if (user) {
    return (
      <Link
        href={profile.href}
        aria-label={profile.label}
        className={cn(iconButtonClass)}
      >
        <User className="size-[21px]" strokeWidth={1.75} aria-hidden />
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
