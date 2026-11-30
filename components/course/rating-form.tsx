"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { useSubmit } from "@/hooks/use-submit";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { rateCourse } from "@/services/courses";

type Props = {
  locale: string;
  slug: string;
  initialRating: number | null;
  labels: {
    yours: string;
    /** These two contain {stars}. */
    rate: string;
    rated: string;
    prompt: string;
    error: string;
  };
};

/** Five stars for someone who owns the course. They can change them later. */
export function RatingForm({ locale, slug, initialRating, labels }: Props) {
  const [rating, setRating] = useState(initialRating);
  const [chosen, setChosen] = useState<number | null>(null);
  const request = useSubmit();
  // The pick shows at once and falls back if it could not be saved.
  const shown = (request.pending ? chosen : rating) ?? 0;

  function pick(stars: number) {
    if (request.pending) return;
    setChosen(stars);
    void request.run(async () => {
      const saved = await rateCourse(slug, { stars });
      setRating(saved.rating);
    });
  }

  return (
    <div
      role="group"
      aria-label={labels.yours}
      aria-busy={request.pending}
      className="flex flex-col gap-1.5 md:flex-row md:flex-wrap md:items-center md:gap-x-5 md:gap-y-2"
    >
      <div className="-ms-2 flex">
        {[1, 2, 3, 4, 5].map((stars) => (
          <button
            key={stars}
            type="button"
            aria-label={labels.rate.replace(
              "{stars}",
              formatNumber(locale, stars),
            )}
            aria-pressed={stars === shown}
            onClick={() => pick(stars)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-[10px] hover:bg-surface"
          >
            <Star
              className={cn(
                "size-7 transition-colors",
                stars <= shown ? "fill-warning text-warning" : "text-muted",
              )}
              strokeWidth={1.5}
              aria-hidden
            />
          </button>
        ))}
      </div>
      <p
        role="status"
        className={cn(
          "text-[14px] leading-[1.5] md:text-[15px]",
          request.failure ? "text-error" : "text-muted",
        )}
      >
        {request.failure
          ? labels.error
          : rating
            ? labels.rated.replace("{stars}", formatNumber(locale, rating))
            : labels.prompt}
      </p>
    </div>
  );
}
