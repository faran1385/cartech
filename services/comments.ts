import { api } from "@/lib/api";
import type {
  Comment,
  CommentEditResponse,
  CommentImageResponse,
  CommentsResponse,
  NewComment,
  RichBlock,
} from "@/types/comment";

// Client-side service. Components call this, never axios directly.
// `resource` is the path of one set of comments: a course's or a lesson's.
export async function fetchComments(
  resource: string,
  params: { locale: string; page: number },
  signal?: AbortSignal,
) {
  const { data } = await api.get<CommentsResponse>(resource, {
    params,
    signal,
  });
  return data;
}

export async function postComment(resource: string, comment: NewComment) {
  const { data } = await api.post<Comment>(resource, comment);
  return data;
}

export async function editComment(
  resource: string,
  id: string,
  body: RichBlock[],
) {
  const { data } = await api.patch<CommentEditResponse>(`${resource}/${id}`, {
    body,
  });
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
