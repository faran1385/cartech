"use client";

import { CommentComposer } from "./comment-composer";
import { useCommentsConfig, useCommentsStoreApi } from "./comments-provider";

type Props = {
  /** The comment being answered. */
  id: string;
  threadId: string;
};

/** The reply box under a comment. Exists only while it is open. */
export function CommentReplyBox({ id, threadId }: Props) {
  const { locale, text, video, post } = useCommentsConfig();
  const store = useCommentsStoreApi();

  return (
    <div className="max-w-[640px] pt-1">
      <CommentComposer
        locale={locale}
        video={video}
        label={text.replyLabel}
        submitLabel={text.reply}
        text={text}
        onCancel={() => store.getState().closeBox()}
        onPost={(body) => post(body, { threadId, id })}
      />
    </div>
  );
}
