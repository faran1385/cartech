"use client";

import { memo, useMemo } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import type { ThreadRow } from "@/lib/comments/tree";
import { CommentEditBox } from "./comment-edit-box";
import { CommentItem } from "./comment-item";
import { CommentReplyBox } from "./comment-reply-box";
import {
  useCommentsConfig,
  useCommentsStore,
  useCommentsStoreApi,
} from "./comments-provider";
import { useDisplayName } from "./use-display-name";
import { useReveal } from "./use-reveal";

type Props = {
  row: ThreadRow;
  threadId: string;
};

/**
 * One comment. It follows only its own highlight, its own open box, its own
 * saved change (and its parent's, for the quote) and its author's name.
 * Any other comment changing leaves it alone.
 */
export const CommentRow = memo(
  function CommentRow({ row, threadId }: Props) {
    useRenderCount(`Row ${row.comment.id}`);
    const { locale, text, video, timestamps } = useCommentsConfig();
    const store = useCommentsStoreApi();
    const reveal = useReveal();
    const { id } = row.comment;
    const parentId = row.parent?.id;

    const edit = useCommentsStore((state) => state.edits[id]);
    const parentEdit = useCommentsStore((state) =>
      parentId ? state.edits[parentId] : undefined,
    );
    const mode = useCommentsStore((state) =>
      state.box?.id === id ? state.box.kind : null,
    );
    const highlighted = useCommentsStore((state) => state.highlighted === id);

    const comment = useMemo(
      () => (edit ? { ...row.comment, ...edit } : row.comment),
      [row.comment, edit],
    );
    const parent = useMemo(
      () =>
        row.parent && parentEdit ? { ...row.parent, ...parentEdit } : row.parent,
      [row.parent, parentEdit],
    );
    const shown = useMemo(
      () => ({ comment, depth: row.depth, parent }),
      [comment, row.depth, parent],
    );

    const name = useDisplayName(comment.author, text.you);
    const parentName = useDisplayName(parent?.author ?? null, text.you);

    return (
      <CommentItem
        locale={locale}
        row={shown}
        highlighted={highlighted}
        replying={mode === "reply"}
        name={name}
        parentName={parentName}
        onReply={() => store.getState().toggleReply(id)}
        onShowParent={reveal}
        onEdit={
          video && comment.author.id === "me"
            ? () => store.getState().startEdit(id)
            : undefined
        }
        timestamps={timestamps}
        editor={
          mode === "edit" ? (
            <CommentEditBox id={id} initial={comment.body} />
          ) : undefined
        }
        text={text}
      >
        {mode === "reply" && <CommentReplyBox id={id} threadId={threadId} />}
      </CommentItem>
    );
  },
  // The server's objects stay the same between renders, so these decide.
  (before, after) =>
    before.threadId === after.threadId &&
    before.row.comment === after.row.comment &&
    before.row.parent === after.row.parent &&
    before.row.depth === after.row.depth,
);
