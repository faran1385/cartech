"use client";

import { useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/auth/submit-button";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/ui/drawer";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import type { AuthMethod } from "@/types/auth";
import type { Contact } from "@/types/profile";
import { ContactCodeForm } from "./contact-code-form";
import { ContactField } from "./contact-field";
import { DrawerSuccess } from "./drawer-success";
import { useContactRequest, type CodeRequest } from "./use-contact-request";

/** Opens on the code step when a code was already sent. */
export type ContactStart = {
  method: AuthMethod;
  code?: CodeRequest;
  /** The verified value being replaced. */
  current?: string;
};

type Props = {
  locale: Locale;
  start: ContactStart;
  open: boolean;
  onClose: () => void;
  onVerified: (method: AuthMethod, contact: Contact) => void;
  text: ProfileContent["account"]["contact"];
  auth: AuthContent;
};

export function ContactDrawer({
  locale,
  start,
  open,
  onClose,
  onVerified,
  text,
  auth,
}: Props) {
  const { method } = start;
  const [code, setCode] = useState(start.code);
  const [done, setDone] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const t = text.drawer;
  const entry = useContactRequest({
    method,
    current: start.current,
    onSent: setCode,
    text,
    errors: auth.errors,
  });
  const step = done ? "done" : code ? "code" : "enter";

  // Runs after the dialog has opened: start typing right away.
  useEffect(() => {
    // Named inputs only: the country picker's search box comes first.
    if (open) body.current?.querySelector<HTMLElement>("input[name]")?.focus();
  }, [open, step]);

  return (
    <Drawer label={t.title[method]} open={open} onClose={onClose}>
      <DrawerHeader
        title={t.title[method]}
        closeLabel={t.close}
        onClose={onClose}
      />
      <DrawerBody>
        <div ref={body} className="px-3 py-3 leading-[normal]">
          {step === "enter" && (
            <form
              noValidate
              onSubmit={entry.submit}
              className="flex flex-col gap-5"
            >
              <p className="leading-normal text-muted rtl:leading-[1.8]">
                {t.enter[method]}
              </p>
              <ContactField
                entry={entry}
                auth={auth}
                emailPlaceholder={auth.fields.emailPlaceholder}
              />
              <SubmitButton pending={entry.pending}>{t.send}</SubmitButton>
            </form>
          )}
          {step === "code" && code && (
            <ContactCodeForm
              locale={locale}
              request={code}
              onBack={() => setCode(undefined)}
              onVerified={(contact) => {
                onVerified(method, contact);
                setDone(true);
              }}
              taken={text.taken[method]}
              text={auth}
            />
          )}
          {step === "done" && (
            <DrawerSuccess message={t.done[method]}>
              <Button onClick={onClose} className="h-[52px] w-full font-bold">
                {t.finish}
              </Button>
            </DrawerSuccess>
          )}
        </div>
      </DrawerBody>
    </Drawer>
  );
}
