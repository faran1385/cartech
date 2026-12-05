"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import { Choice } from "@/components/ui/choice";
import { useAuthForm, useAuthFormApi } from "./auth-form-context";

/** Login: "Remember me". Toggling it renders this checkbox and nothing else. */
export function RememberChoice({ label }: { label: string }) {
  useRenderCount("Remember me");
  const store = useAuthFormApi();
  const remember = useAuthForm((state) => state.remember);

  return (
    <Choice
      type="checkbox"
      name="remember"
      label={label}
      checked={remember}
      onChange={(event) =>
        store.getState().set("remember", event.target.checked)
      }
      className="min-h-11 px-0 hover:bg-transparent has-checked:font-normal"
    />
  );
}
