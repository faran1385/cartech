"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import type { AuthMethod } from "@/types/auth";
import type { Contact, Profile } from "@/types/profile";
import { AddContactForm } from "./add-contact-form";
import { ContactDrawer, type ContactStart } from "./contact-drawer";
import { ContactRow } from "./contact-row";

type Props = {
  locale: Locale;
  profile: Profile;
  onVerified: (method: AuthMethod, contact: Contact) => void;
  text: ProfileContent["account"]["contact"];
  auth: AuthContent;
};

const methods: AuthMethod[] = ["phone", "email"];

/** Phone and email: add, change or verify. Each ends with a code. */
export function ContactSection({
  locale,
  profile,
  onVerified,
  text,
  auth,
}: Props) {
  // The drawer keeps its content while it slides out, so open is separate.
  const [session, setSession] = useState<
    (ContactStart & { key: number }) | null
  >(null);
  const [open, setOpen] = useState(false);

  function start(next: ContactStart) {
    setSession((current) => ({ ...next, key: (current?.key ?? 0) + 1 }));
    setOpen(true);
  }

  return (
    <>
      {methods.map((method) => {
        const contact = profile[method];
        return contact ? (
          <ContactRow
            key={method}
            locale={locale}
            method={method}
            contact={contact}
            onStart={start}
            text={text}
            auth={auth}
          />
        ) : (
          <AddContactForm
            key={method}
            method={method}
            onStart={start}
            text={text}
            auth={auth}
          />
        );
      })}
      {session && (
        <ContactDrawer
          key={session.key}
          locale={locale}
          start={session}
          open={open}
          onClose={() => setOpen(false)}
          onVerified={onVerified}
          text={text}
          auth={auth}
        />
      )}
    </>
  );
}
