"use client";

import { Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showProfileTab } from "@/lib/profile/tabs";

type Props = { children: string; className?: string };

/** Opens the Certificates tab from a finished course. */
export function ShowCertificatesButton({ children, className }: Props) {
  return (
    <Button
      variant="secondary"
      data-show-tab="certificates"
      onClick={() => showProfileTab("certificates")}
      className={className}
    >
      <Award
        className="size-[18px] text-brand-action"
        strokeWidth={1.75}
        aria-hidden
      />
      {children}
    </Button>
  );
}
