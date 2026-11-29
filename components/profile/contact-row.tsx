"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { fieldLabelClass } from "@/components/ui/field";
import { FieldError } from "@/components/ui/field-error";
import { useSubmit } from "@/hooks/use-submit";
import type { Locale } from "@/lib/i18n/config";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { formatPhone } from "@/lib/profile/format";
import { requestContactCode } from "@/services/profile";
import type { AuthMethod } from "@/types/auth";
import type { Contact } from "@/types/profile";
import type { ContactStart } from "./contact-drawer";

type Props = {
  locale: Locale;
  method: AuthMethod;
  contact: Contact;
  onStart: (start: ContactStart) => void;
  text: ProfileContent["account"]["contact"];
  auth: AuthContent;
};

/** A saved phone number or email, with its state and what can be done. */
export function ContactRow({
  locale,
  method,
  contact,
  onStart,
  text,
  auth,
}: Props) {
  const id = useId();
  const request = useSubmit();
  const display =
    method === "phone" ? formatPhone(locale, contact.value) : contact.value;
  const Status = contact.verified ? CircleCheck : CircleAlert;

  function verify() {
    const identifier = { method, value: contact.value };
    void request.run(async () => {
      const { resendAfter } = await requestContactCode({ identifier });
      onStart({ method, code: { identifier, display, resendAfter } });
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClass}>
        {auth.fields[method]}
      </label>
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <input
          id={id}
          readOnly
          dir="ltr"
          value={display}
          className="tabular h-[52px] w-full min-w-0 rounded-lg border border-border bg-surface px-4 text-base text-ellipsis md:flex-[1_1_220px] rtl:text-right"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="flex h-7 items-center gap-1.5 rounded-full border border-border px-2.5 text-[13px] font-medium whitespace-nowrap">
            <Status
              className={`size-3.5 ${contact.verified ? "text-success" : "text-warning"}`}
              aria-hidden
            />
            {contact.verified ? text.verified : text.unverified}
          </span>
          {contact.verified ? (
            <Button
              variant="secondary"
              aria-label={text.changeLabel[method]}
              aria-haspopup="dialog"
              onClick={() => onStart({ method, current: contact.value })}
              className="px-4 text-[15px]"
            >
              {text.change}
            </Button>
          ) : (
            <Button
              aria-busy={request.pending}
              disabled={request.pending}
              onClick={verify}
              className="text-[15px] font-bold"
            >
              {request.pending && (
                <LoaderCircle
                  className="size-[18px] animate-spin"
                  aria-hidden
                />
              )}
              {text.verify}
            </Button>
          )}
        </div>
      </div>
      {request.failure ? (
        <FieldError>
          {request.failure === "contact_taken"
            ? text.taken[method]
            : auth.errors.generic}
        </FieldError>
      ) : (
        !contact.verified && (
          <p className="text-[14px] text-muted">{text.verifyHint[method]}</p>
        )
      )}
    </div>
  );
}
