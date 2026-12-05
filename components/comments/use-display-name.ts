import { useAuthStore } from "@/stores/auth";
import type { CommentAuthor } from "@/types/comment";

/**
 * The name to show for an author. Your own comments follow your account's
 * name, and only they re-render when it changes. Empty for no author.
 */
export function useDisplayName(author: CommentAuthor | null, you: string) {
  return useAuthStore((state) => {
    if (!author) return "";
    if (author.id !== "me") return author.name;
    const own = [state.user?.firstName, state.user?.lastName]
      .filter(Boolean)
      .join(" ");
    return own || you;
  });
}
