"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { TextField } from "@/components/ui/text-field";
import type { AuthContent } from "@/lib/i18n/server";

type Props = Omit<ComponentProps<typeof TextField>, "type" | "trailing"> & {
  text: Pick<AuthContent["fields"], "showPassword" | "hidePassword">;
};

/** Password input with a show / hide button. Passwords are typed left to right. */
export function PasswordField({ text, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      dir="ltr"
      autoCapitalize="none"
      spellCheck={false}
      // The button sits on the page's end side, whatever the input's direction.
      className="[html[dir=ltr]_&]:pr-[52px] [html[dir=rtl]_&]:pl-[52px]"
      trailing={
        <button
          type="button"
          aria-label={visible ? text.hidePassword : text.showPassword}
          onClick={() => setVisible(!visible)}
          className="absolute end-1 top-[3px] flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:text-foreground"
        >
          <Icon className="size-5" strokeWidth={1.75} aria-hidden />
        </button>
      }
    />
  );
}
