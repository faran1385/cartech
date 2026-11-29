import { Check, LoaderCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type Props = {
  label: string;
  pending: boolean;
  /** Confirmation shown after a save, until the next edit. */
  saved: boolean;
  savedText: string;
  /** Message of a failed save. */
  error?: string;
};

/** The submit button of a settings form with its result. */
export function SaveRow({ label, pending, saved, savedText, error }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-col items-center gap-3 md:flex-row md:gap-4">
        <Button
          type="submit"
          aria-busy={pending}
          disabled={pending}
          className="h-12 w-full font-bold md:w-auto"
        >
          {pending && (
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          )}
          {label}
        </Button>
        {/* Always mounted, so the message is announced when it appears. */}
        <p role="status" className="flex items-center gap-2 font-medium">
          {saved && (
            <>
              <Check className="size-[18px] text-success" aria-hidden />
              {savedText}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
