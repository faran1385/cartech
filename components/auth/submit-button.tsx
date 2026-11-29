import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authButtonClass } from "./button-class";

type Props = { pending: boolean; children: string };

/** The main button of an auth form. It keeps its label while the request runs. */
export function SubmitButton({ pending, children }: Props) {
  return (
    <Button
      type="submit"
      aria-busy={pending}
      disabled={pending}
      className={authButtonClass}
    >
      {pending && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}
