"use client";

import { LoaderCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCommentPictures } from "@/hooks/use-comment-pictures";
import { useSubmit } from "@/hooks/use-submit";
import { MAX_BODY_LENGTH } from "@/lib/comments/limits";
import { toPlainText } from "@/lib/comments/rich-text";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import type { RichBlock } from "@/types/comment";

// Loaded when it is first shown. The placeholder holds its exact height.
const RichEditor = dynamic(() => import("./rich-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-[230px] rounded-xl" />,
});

type Props = {
  /** Accessible name and placeholder of the text. */
  label: string;
  submitLabel: string;
  text: CourseContent["comments"];
  locale: Locale;
  /** For comments on a video: its own tools and "add time". */
  video?: boolean;
  /** The comment being changed, when editing. */
  initial?: RichBlock[];
  /** Said when the request fails; by default, that nothing was posted. */
  failureText?: string;
  /** Puts the cursor in the editor when it appears; replies always do. */
  autoFocus?: boolean;
  /** Shows a cancel button, for a reply box. */
  onCancel?: () => void;
  onPost: (body: RichBlock[]) => Promise<void>;
};

/** Editor and post button: for a new comment or a reply. */
export function CommentComposer({
  label,
  submitLabel,
  text,
  locale,
  video,
  initial,
  failureText = text.postError,
  onCancel,
  autoFocus = !!onCancel,
  onPost,
}: Props) {
  const [writing, setWriting] = useState<RichBlock[]>(
    () => initial?.filter((block) => block.type !== "image") ?? [],
  );
  const attachments = useCommentPictures(() =>
    (initial ?? [])
      .flatMap((block) => (block.type === "image" ? [block.src] : []))
      .map((src, index) => ({
        name: text.editor.pictureName.replace(
          "{number}",
          formatNumber(locale, index + 1),
        ),
        src,
      })),
  );
  const [tooLong, setTooLong] = useState(false);
  // A posted comment leaves an empty editor behind.
  const [round, setRound] = useState(0);
  const request = useSubmit();
  const body: RichBlock[] = [
    ...writing,
    ...attachments.pictures.flatMap(({ src }) =>
      src ? [{ type: "image" as const, src }] : [],
    ),
  ];
  const empty = toPlainText(body, text.photo).length === 0;
  // A picture that has not arrived yet would be left out.
  const blocked = empty || attachments.uploading || request.pending;

  function submit() {
    if (blocked) return;
    const long = JSON.stringify(body).length > MAX_BODY_LENGTH - 1000;
    setTooLong(long);
    if (long) return;
    void request.run(async () => {
      await onPost(body);
      setWriting([]);
      attachments.clear();
      setRound((value) => value + 1);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <RichEditor
        key={round}
        label={label}
        labels={text.editor}
        autoFocus={autoFocus}
        video={video ? { locale, addTime: text.addTime } : undefined}
        // Only the first editor starts from the old text.
        initial={round === 0 ? initial : undefined}
        attachments={attachments}
        onChange={setWriting}
        onSubmit={submit}
      >
        {onCancel && (
          <Button variant="tertiary" className="text-muted" onClick={onCancel}>
            {text.cancel}
          </Button>
        )}
        <Button
          aria-busy={request.pending}
          disabled={blocked}
          onClick={submit}
          className="h-12 font-medium md:h-11 md:font-bold"
        >
          {request.pending && (
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          )}
          {submitLabel}
        </Button>
      </RichEditor>
      {(tooLong || request.failure) && (
        <Alert>{tooLong ? text.editor.tooLong : failureText}</Alert>
      )}
    </div>
  );
}
