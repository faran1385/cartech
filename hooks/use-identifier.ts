"use client";

import { useState } from "react";
import { defaultCountry, type CountryCode } from "@/lib/auth/countries";
import {
  checkIdentifier,
  displayOf,
  identifierOf,
} from "@/lib/auth/identifier";
import type { AuthMethod } from "@/types/auth";

export type { IdentifierProblem } from "@/lib/auth/identifier";

/**
 * The "phone or email" part of the auth forms, held in one component's state.
 * The auth forms keep it in a store instead (components/auth/auth-form-store.ts)
 * so typing renders only the field being typed in.
 */
export function useIdentifier(initialMethod: AuthMethod = "phone") {
  const [method, setMethod] = useState<AuthMethod>(initialMethod);
  const [country, setCountry] = useState<CountryCode>(defaultCountry);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const draft = { method, country, phone, email };

  return {
    method,
    setMethod,
    country,
    setCountry,
    phone,
    setPhone,
    email,
    setEmail,
    identifier: identifierOf(draft),
    /** For "we sent a code to ...". */
    display: displayOf(draft),
    /** What is wrong with the current entry, or null when it can be sent. */
    check: () => checkIdentifier(draft),
  };
}

export type IdentifierState = ReturnType<typeof useIdentifier>;
