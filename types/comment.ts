/** A run of text with its formatting. */
export type RichText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
};

/**
 * Comment bodies are data, never HTML, so nothing a person types can run as
 * markup when it is shown.
 */
export type RichBlock =
  | { type: "paragraph"; children: RichText[]; align?: "center" }
  | { type: "list"; items: RichText[][]; align?: "center" }
  | { type: "image"; src: string };

export type CommentAuthor = {
  id: string;
  name: string;
  /** A member of the company's team. */
  isTeam?: boolean;
};

export type Comment = {
  id: string;
  /** The comment this one answers; null starts a thread. Any depth. */
  parentId: string | null;
  author: CommentAuthor;
  /** ISO date and time. */
  createdAt: string;
  /** Set once its author has changed it. */
  editedAt?: string;
  body: RichBlock[];
};

/** A first comment with every reply under it, as one flat list. */
export type CommentThread = {
  id: string;
  comments: Comment[];
};

export type CommentsResponse = {
  threads: CommentThread[];
  page: number;
  totalPages: number;
  /** Comments and replies together. */
  total: number;
};

export type NewComment = Pick<Comment, "parentId" | "body">;

/** An author's change to their own comment. */
export type CommentEdit = Pick<Comment, "body">;
export type CommentEditResponse = Pick<Comment, "id" | "body" | "editedAt">;

export type CommentImageResponse = { src: string };

/** The `message` of a failed comment request. */
export type CommentErrorCode =
  "invalid_comment" | "invalid_image" | "not_found";
