import { User } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/profile/format";
import type { Profile } from "@/types/profile";

type Props = {
  profile: Pick<Profile, "firstName" | "lastName" | "avatarUrl">;
  /** Alternative text for a photo; leave empty when a name is beside it. */
  alt?: string;
  className?: string;
};

/** The photo, or the initials, or a person icon. Size it with classes. */
export function Avatar({ profile, alt = "", className }: Props) {
  const letters = initials(profile);

  return (
    <span
      className={cn(
        "relative flex flex-none items-center justify-center overflow-hidden rounded-full border border-border bg-surface font-bold",
        letters ? "text-brand-action" : "text-muted",
        className,
      )}
    >
      {profile.avatarUrl ? (
        <Image
          src={profile.avatarUrl}
          alt={alt}
          fill
          sizes="88px"
          // The mock returns the picture inline; drop this with real URLs.
          unoptimized={profile.avatarUrl.startsWith("data:")}
          className="object-cover"
        />
      ) : letters ? (
        <span aria-hidden>{letters}</span>
      ) : (
        <User className="size-[42%]" strokeWidth={1.5} aria-hidden />
      )}
    </span>
  );
}
