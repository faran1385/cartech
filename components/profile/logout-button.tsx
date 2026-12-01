"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { useSubmit } from "@/hooks/use-submit";
import { cn } from "@/lib/cn";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import { logout } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import { useMiniPlayerStore } from "@/stores/mini-player";

type Props = {
  locale: Locale;
  label: string;
  failed: string;
  className?: string;
};

export function LogoutButton({ locale, label, failed, className }: Props) {
  const router = useRouter();
  const clearUser = useAuthStore((state) => state.logout);
  const request = useSubmit();

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Button
        variant="secondary"
        aria-busy={request.pending}
        disabled={request.pending}
        onClick={() =>
          void request.run(async () => {
            await logout();
            clearUser();
            // Bought lessons stop with the session.
            useMiniPlayerStore.getState().close();
            router.push(localizedHref(locale));
          })
        }
        className="h-12 md:h-11 md:text-[15px]"
      >
        {request.pending ? (
          <LoaderCircle className="size-[18px] animate-spin" aria-hidden />
        ) : (
          <LogOut
            className="size-[18px] rtl:-scale-x-100"
            strokeWidth={1.75}
            aria-hidden
          />
        )}
        {label}
      </Button>
      {request.failure && <FieldError>{failed}</FieldError>}
    </div>
  );
}
