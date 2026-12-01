import { api } from "@/lib/api";
import type {
  Comment,
  CommentImageResponse,
  CommentsResponse,
  NewComment,
} from "@/types/comment";

// Client-side service. Components call this, never axios directly.
export async function fetchComments(
  slug: string,
  params: { locale: string; page: number },
  signal?: AbortSignal,
) {
  const { data } = await api.get<CommentsResponse>(
    `/courses/${slug}/comments`,
    { params, signal },
  );
  return data;
}

export async function postComment(slug: string, comment: NewComment) {
  const { data } = await api.post<Comment>(
    `/courses/${slug}/comments`,
    comment,
  );
  return data;
}

export async function uploadCommentImage(file: File, signal?: AbortSignal) {
  const form = new FormData();
  form.append("image", file);
  const { data } = await api.post<CommentImageResponse>(
    "/comments/images",
    form,
    { signal },
  );
  return data;
}
