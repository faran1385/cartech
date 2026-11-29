import { Check, Dot } from "lucide-react";
import { cn } from "@/lib/cn";
import { checkPassword, passwordRules } from "@/lib/auth/validation";
import type { AuthContent } from "@/lib/i18n/server";

const tones = [
  "bg-error",
  "bg-error",
  "bg-warning",
  "bg-success",
  "bg-success",
];

type Props = { password: string; text: AuthContent["strength"] };

/** Four-step strength bar with the rules listed under it. */
export function PasswordStrength({ password, text }: Props) {
  const { met, score } = checkPassword(password);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-6 items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden>
          {[0, 1, 2, 3].map((step) => (
            <span
              key={step}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-300",
                step < score ? tones[score] : "bg-border",
              )}
            />
          ))}
        </div>
        <span
          role="status"
          className="min-w-12 flex-none text-end text-sm font-bold"
        >
          {text.levels[score - 1]}
        </span>
      </div>
      <ul aria-label={text.label} className="flex flex-col gap-2">
        {passwordRules.map((rule) => {
          const Icon = met[rule] ? Check : Dot;
          return (
            <li
              key={rule}
              className="flex items-center gap-2.5 text-sm text-muted"
            >
              <Icon
                className={cn(
                  "size-3.5 flex-none",
                  met[rule] && "text-success",
                )}
                strokeWidth={met[rule] ? 2.5 : 5}
                aria-hidden
              />
              {text.rules[rule]}
              <span className="sr-only">
                : {met[rule] ? text.met : text.unmet}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
