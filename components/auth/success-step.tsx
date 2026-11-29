import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthHeading } from "./auth-heading";
import { authButtonClass } from "./button-class";

type Props = {
  title: string;
  text: string;
  action: { href: string; label: string };
};

export function SuccessStep({ title, text, action }: Props) {
  return (
    <div className="flex flex-col items-start gap-8">
      <span className="flex size-16 items-center justify-center rounded-full bg-success/12 text-success">
        <Check className="size-[30px]" strokeWidth={2} aria-hidden />
      </span>
      <AuthHeading title={title} focus>
        {text}
      </AuthHeading>
      <Button href={action.href} className={authButtonClass}>
        {action.label}
      </Button>
    </div>
  );
}
