"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm } from "./auth-form-context";
import { PasswordStrength } from "./password-strength";

/** The strength bar. It is the only other part that follows the password. */
export function PasswordMeter({ text }: { text: AuthContent["strength"] }) {
  useRenderCount("Password strength");
  const password = useAuthForm((state) => state.password);

  return <PasswordStrength password={password} text={text} />;
}
