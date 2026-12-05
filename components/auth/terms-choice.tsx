"use client";

import Link from "next/link";
import { useId } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { Choice } from "@/components/ui/choice";
import { FieldError } from "@/components/ui/field-error";
import type { AuthContent } from "@/lib/i18n/server";
import { useAuthForm, useAuthFormApi } from "./auth-form-context";
import { textButtonClass } from "./button-class";

type Props = {
  onEdit: () => void;
  text: Pick<AuthContent, "signup" | "errors">;
};

/** Sign-up: agree to the terms, with its error. Follows only those two. */
export function TermsChoice({ onEdit, text }: Props) {
  useRenderCount("Terms");
  const store = useAuthFormApi();
  const errorId = useId();
  const agreed = useAuthForm((state) => state.agreed);
  const problem = useAuthForm((state) => state.problems.terms);
  const t = text.signup;

  return (
    <div className="flex flex-col gap-1">
      <Choice
        type="checkbox"
        name="terms"
        checked={agreed}
        onChange={(event) => {
          store.getState().set("agreed", event.target.checked);
          onEdit();
        }}
        aria-invalid={!!problem || undefined}
        aria-describedby={problem ? errorId : undefined}
        className="min-h-11 px-0 leading-[1.45] hover:bg-transparent has-checked:font-normal"
        label={
          <span>
            {t.agreeBefore}{" "}
            <Link href="#" className={textButtonClass}>
              {t.terms}
            </Link>{" "}
            {t.and}{" "}
            <Link href="#" className={textButtonClass}>
              {t.privacy}
            </Link>
            {t.agreeAfter}
          </span>
        }
      />
      {problem && <FieldError id={errorId}>{text.errors[problem]}</FieldError>}
    </div>
  );
}
