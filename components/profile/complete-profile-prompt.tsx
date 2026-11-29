import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProfileContent } from "@/lib/i18n/server";

type Props = { text: ProfileContent["prompt"]; onComplete: () => void };

export function CompleteProfilePrompt({ text, onComplete }: Props) {
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-[20px] bg-surface p-5 md:mt-8 md:flex-row md:items-center md:gap-5 md:px-6">
      <span className="hidden size-11 flex-none items-center justify-center rounded-md bg-brand-tint text-brand-action md:flex">
        <User className="size-[22px]" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-[17px] font-bold">{text.title}</p>
        <p className="leading-normal text-muted rtl:leading-[1.8]">
          {text.text}
        </p>
      </div>
      <Button onClick={onComplete} className="h-12 flex-none font-bold">
        {text.action}
      </Button>
    </div>
  );
}
