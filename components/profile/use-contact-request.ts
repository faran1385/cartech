"use client";

import { useState, type FormEvent } from "react";
import { useIdentifier, type IdentifierProblem } from "@/hooks/use-identifier";
import { useSubmit } from "@/hooks/use-submit";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { requestContactCode } from "@/services/profile";
import type { AuthMethod, Identifier } from "@/types/auth";

export type CodeRequest = {
  identifier: Identifier;
  /** The identifier as typed, for "we sent a code to ...". */
  display: string;
  resendAfter: number;
};

type Options = {
  method: AuthMethod;
  /** The saved value, so it is not "changed" to itself. */
  current?: string;
  onSent: (request: CodeRequest) => void;
  text: ProfileContent["account"]["contact"];
  errors: AuthContent["errors"];
};

/** A phone or email entry that is checked and then sent a code. */
export function useContactRequest({
  method,
  current,
  onSent,
  text,
  errors,
}: Options) {
  const identifier = useIdentifier(method);
  const [problem, setProblem] = useState<IdentifierProblem | "same" | null>(
    null,
  );
  const request = useSubmit();

  const error =
    problem === "same"
      ? text.same[method]
      : problem
        ? errors[problem]
        : request.failure === "contact_taken"
          ? text.taken[method]
          : request.failure && errors.generic;

  function edited() {
    setProblem(null);
    request.clear();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const found = identifier.check();
    if (found) return setProblem(found);
    if (identifier.identifier.value === current) return setProblem("same");
    void request.run(async () => {
      const { resendAfter } = await requestContactCode({
        identifier: identifier.identifier,
      });
      onSent({
        identifier: identifier.identifier,
        display: identifier.display,
        resendAfter,
      });
    });
  }

  return {
    identifier,
    error: error || undefined,
    pending: request.pending,
    edited,
    submit,
  };
}
