"use client";

import { useState } from "react";
import {
  defaultCountry,
  getCountry,
  type CountryCode,
} from "@/lib/auth/countries";
import { isEmailAddress, isPhoneNumber, toE164 } from "@/lib/auth/validation";
import type { AuthMethod, Identifier } from "@/types/auth";

export type IdentifierProblem =
  "phoneRequired" | "phoneInvalid" | "emailRequired" | "emailInvalid";

/** The "phone or email" part of the auth forms. Both drafts are kept. */
export function useIdentifier(initialMethod: AuthMethod = "phone") {
  const [method, setMethod] = useState<AuthMethod>(initialMethod);
  const [country, setCountry] = useState<CountryCode>(defaultCountry);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const { dial } = getCountry(country);
  const address = email.trim();

  const identifier: Identifier = {
    method,
    value: method === "phone" ? toE164(dial, phone) : address,
  };

  /** What is wrong with the current entry, or null when it can be sent. */
  function check(): IdentifierProblem | null {
    if (method === "phone") {
      if (!phone.trim()) return "phoneRequired";
      return isPhoneNumber(dial, phone) ? null : "phoneInvalid";
    }
    if (!address) return "emailRequired";
    return isEmailAddress(address) ? null : "emailInvalid";
  }

  return {
    method,
    setMethod,
    country,
    setCountry,
    phone,
    setPhone,
    email,
    setEmail,
    identifier,
    /** For "we sent a code to ...". */
    display:
      method === "phone"
        ? `${dial} ${identifier.value.slice(dial.length)}`
        : address,
    check,
  };
}

export type IdentifierState = ReturnType<typeof useIdentifier>;
