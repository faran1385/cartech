"use client";

import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import type { AuthMethod } from "@/types/auth";
import { ContactField } from "./contact-field";
import type { ContactStart } from "./contact-drawer";
import { useContactRequest } from "./use-contact-request";

type Props = {
  method: AuthMethod;
  onStart: (start: ContactStart) => void;
  text: ProfileContent["account"]["contact"];
  auth: AuthContent;
};

/** For the phone or email the account does not have yet. */
export function AddContactForm({ method, onStart, text, auth }: Props) {
  const entry = useContactRequest({
    method,
    onSent: (code) => onStart({ method, code }),
    text,
    errors: auth.errors,
  });

  return (
    <form noValidate onSubmit={entry.submit} className="flex flex-col gap-3">
      <ContactField
        entry={entry}
        auth={auth}
        emailPlaceholder={text.emailPlaceholder}
      />
      <Button
        type="submit"
        aria-busy={entry.pending}
        disabled={entry.pending}
        className="text-[15px] font-bold md:self-start"
      >
        {entry.pending && (
          <LoaderCircle className="size-[18px] animate-spin" aria-hidden />
        )}
        {text.add}
      </Button>
      <p className="text-[14px] text-muted">{text.addHint}</p>
    </form>
  );
}
