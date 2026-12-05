import { createStore, type StoreApi } from "zustand/vanilla";
import { defaultCountry, type CountryCode } from "@/lib/auth/countries";
import type { IdentifierProblem } from "@/lib/auth/identifier";
import type { AuthMethod } from "@/types/auth";

/** The error to show under each field, as the key of its message. */
export type Problems = {
  identifier?: IdentifierProblem;
  password?: "passwordRequired" | "passwordShort";
  terms?: "terms";
};

export type AuthFormValues = {
  method: AuthMethod;
  country: CountryCode;
  phone: string;
  email: string;
  password: string;
  /** Sign-up: agreed to the terms. */
  agreed: boolean;
  /** Login: stay signed in. */
  remember: boolean;
};

export type AuthFormState = AuthFormValues & {
  problems: Problems;
  set: <K extends keyof AuthFormValues>(
    key: K,
    value: AuthFormValues[K],
  ) => void;
  setProblems: (problems: Problems) => void;
  clearProblems: () => void;
};

export type AuthFormStore = StoreApi<AuthFormState>;

/**
 * What an auth form's fields hold. Each field subscribes to its own value, so
 * typing in one renders that field and nothing else. The form reads everything
 * when it is sent, with `getState()`.
 */
export function createAuthFormStore(
  initial?: Partial<AuthFormValues>,
): AuthFormStore {
  return createStore<AuthFormState>()((set) => ({
    method: "phone",
    country: defaultCountry,
    phone: "",
    email: "",
    password: "",
    agreed: false,
    remember: false,
    ...initial,
    problems: {},
    set: (key, value) => set({ [key]: value } as Partial<AuthFormValues>),
    setProblems: (problems) => set({ problems }),
    clearProblems: () =>
      set((state) =>
        Object.keys(state.problems).length ? { problems: {} } : state,
      ),
  }));
}
