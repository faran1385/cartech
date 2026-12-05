"use client";

import { memo } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { CommentComposer } from "./comment-composer";
import { useCommentsConfig } from "./comments-provider";

/** The box at the top, for a new comment. Reads nothing that changes. */
export const NewCommentBox = memo(function NewCommentBox() {
  useRenderCount("New comment box");
  const { locale, text, video, post } = useCommentsConfig();

  return (
    <CommentComposer
      locale={locale}
      video={video}
      label={text.write}
      submitLabel={text.post}
      text={text}
      onPost={(body) => post(body, null)}
    />
  );
});
