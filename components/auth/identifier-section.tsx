"use client";

import { memo, type ReactNode } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm } from "./auth-form-context";
import { EmailInput } from "./email-input";
import { MethodSwitch } from "./method-switch";
import { PhoneInput } from "./phone-input";

type Props = {
  /** Accessible name of the Phone / Email switch. */
  tabsLabel: string;
  /** Called on any edit, so old errors can be cleared. */
  onEdit: () => void;
  flagged?: boolean;
  /** A message of the form's own, by method, such as "this account exists". */
  taken?: { phone: ReactNode; email: ReactNode };
  text: Pick<
    AuthContent,
    "method" | "fields" | "countryPicker" | "countries" | "errors"
  >;
};

/**
 * Phone / Email switch and the matching field. It only decides which field
 * shows; each part follows its own value.
 */
export const IdentifierSection = memo(function IdentifierSection({
  tabsLabel,
  onEdit,
  flagged,
  taken,
  text,
}: Props) {
  useRenderCount("Identifier section");
  const method = useAuthForm((state) => state.method);

  return (
    <div className="flex flex-col gap-3">
      <MethodSwitch label={tabsLabel} onEdit={onEdit} text={text.method} />
      {method === "phone" ? (
        <PhoneInput
          onEdit={onEdit}
          flagged={flagged}
          taken={taken?.phone}
          text={text}
        />
      ) : (
        <EmailInput
          onEdit={onEdit}
          flagged={flagged}
          taken={taken?.email}
          text={text}
        />
      )}
    </div>
  );
});
