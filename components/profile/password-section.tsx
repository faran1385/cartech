"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { PasswordDrawer } from "./password-drawer";

type Props = {
  /** The account's phone or email, so password managers file the password. */
  username: string;
  text: ProfileContent["account"]["password"];
  auth: AuthContent;
};

export function PasswordSection({ username, text, auth }: Props) {
  const [open, setOpen] = useState(false);
  // A new key on every opening starts the form empty.
  const [visit, setVisit] = useState(0);

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border py-3 ps-4 pe-3 md:px-5 md:py-4">
      <span className="flex items-center gap-2 text-base font-medium">
        <Lock className="size-5 text-muted" strokeWidth={1.75} aria-hidden />
        {text.label}
      </span>
      <Button
        variant="secondary"
        aria-label={text.change}
        aria-haspopup="dialog"
        onClick={() => {
          setVisit((value) => value + 1);
          setOpen(true);
        }}
        className="px-4 text-[15px]"
      >
        <span className="md:hidden">{text.changeShort}</span>
        <span className="hidden md:inline">{text.change}</span>
      </Button>
      <PasswordDrawer
        key={visit}
        username={username}
        open={open}
        onClose={() => setOpen(false)}
        text={text}
        auth={auth}
      />
    </div>
  );
}
