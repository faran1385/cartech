"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm, useAuthFormApi } from "./auth-form-context";
import { MethodTabs } from "./method-tabs";

type Props = {
  label: string;
  onEdit: () => void;
  text: AuthContent["method"];
};

/** The Phone / Email switch. It follows the method and nothing else. */
export function MethodSwitch({ label, onEdit, text }: Props) {
  useRenderCount("Method tabs");
  const store = useAuthFormApi();
  const method = useAuthForm((state) => state.method);

  return (
    <MethodTabs
      label={label}
      value={method}
      onChange={(next) => {
        store.getState().set("method", next);
        onEdit();
      }}
      text={text}
    />
  );
}
