"use client";

import type { RichBlock } from "@/types/comment";
import { CommentComposer } from "./comment-composer";
import { useCommentsConfig, useCommentsStoreApi } from "./comments-provider";

type Props = {
  id: string;
  /** What the comment says now. */
  initial: RichBlock[];
};

/** The editor that takes the place of a comment's text. Exists only while open. */
export function CommentEditBox({ id, initial }: Props) {
  const { locale, text, video, save } = useCommentsConfig();
  const store = useCommentsStoreApi();

  return (
    <div className="max-w-[640px] pt-1">
      <CommentComposer
        locale={locale}
        video={video}
        label={text.editLabel}
        submitLabel={text.save}
        failureText={text.saveError}
        text={text}
        initial={initial}
        onCancel={() => store.getState().closeBox()}
        onPost={(body) => save(id, body)}
      />
    </div>
  );
}
