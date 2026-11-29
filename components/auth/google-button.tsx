import { LoaderCircle } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { authButtonClass } from "./button-class";

type Props = {
  label: string;
  pending: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export function GoogleButton({ label, pending, disabled, onClick }: Props) {
  return (
    <Button
      variant="secondary"
      aria-busy={pending}
      disabled={pending || disabled}
      onClick={onClick}
      className={cn(authButtonClass, "gap-3 font-medium")}
    >
      {pending ? (
        <LoaderCircle className="size-5 animate-spin" aria-hidden />
      ) : (
        <Image src="/google.svg" alt="" width={20} height={20} />
      )}
      {label}
    </Button>
  );
}
