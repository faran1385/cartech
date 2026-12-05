import { createContext, useContext } from "react";
import { useStore } from "zustand";
import type { AuthFormState, AuthFormStore } from "./auth-form-store";

export const AuthFormContext = createContext<AuthFormStore | null>(null);

export function useAuthFormApi() {
  const store = useContext(AuthFormContext);
  if (!store) throw new Error("Used outside an auth form");
  return store;
}

/** Re-renders only when what `selector` picks changes. */
export function useAuthForm<T>(selector: (state: AuthFormState) => T): T {
  return useStore(useAuthFormApi(), selector);
}
