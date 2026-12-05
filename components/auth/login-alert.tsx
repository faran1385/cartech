"use client";

import { Alert } from "@/components/ui/alert";
import type { AuthMethod } from "@/types/auth";
import { useAuthForm } from "./auth-form-context";

type Props = {
  /** The account was not found or the password was wrong. */
  wrong: boolean;
  wrongText: Record<AuthMethod, string>;
  genericText: string;
};

/** Login's failure message. Which one shows follows the Phone / Email switch. */
export function LoginAlert({ wrong, wrongText, genericText }: Props) {
  const method = useAuthForm((state) => state.method);

  return <Alert>{wrong ? wrongText[method] : genericText}</Alert>;
}
