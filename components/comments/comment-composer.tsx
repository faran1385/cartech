"use client";

import { LoaderCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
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
  onPost,
}: Props) {
  const [seed] = useState(
    () => initial?.filter((block) => block.type !== "image") ?? [],
  );
  /**
   * What the editor holds, kept in a ref: typing changes it on every key, and
   * only whether there is any text decides what this component shows.
   */
  const writing = useRef<RichBlock[]>(seed);
  const [hasText, setHasText] = useState(
    () => toPlainText(seed, text.photo).length > 0,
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
  // A picture that has not arrived yet would be left out.
  const empty =
    !hasText && !attachments.pictures.some((picture) => picture.src);
  const blocked = empty || attachments.uploading || request.pending;

  function change(body: RichBlock[]) {
    writing.current = body;
    // The same answer as before renders nothing.
    setHasText(toPlainText(body, text.photo).length > 0);
  }

  function submit() {
    if (blocked) return;
    const body: RichBlock[] = [
      ...writing.current,
      ...attachments.pictures.flatMap(({ src }) =>
        src ? [{ type: "image" as const, src }] : [],
      ),
    ];
    const long = JSON.stringify(body).length > MAX_BODY_LENGTH - 1000;
    setTooLong(long);
    if (long) return;
    void request.run(async () => {
      await onPost(body);
      writing.current = [];
      setHasText(false);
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
        autoFocus={!!onCancel}
        video={video ? { locale, addTime: text.addTime } : undefined}
        // Only the first editor starts from the old text.
        initial={round === 0 ? initial : undefined}
        attachments={attachments}
        onChange={change}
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
