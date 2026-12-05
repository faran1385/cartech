import { useCallback } from "react";
import { scrollToElement } from "@/lib/comments/scroll";
import { commentDomId } from "./comment-item";
import { useCommentsStoreApi } from "./comments-provider";

/**
 * Scrolls to a comment, focuses it and highlights it for a moment. Says false
 * when it is not on the page. The same function for the life of the section.
 */
export function useReveal() {
  const store = useCommentsStoreApi();

  return useCallback(
    (id: string) => {
      const element = document.getElementById(commentDomId(id));
      if (!element) return false;
      scrollToElement(element, "center");
      element.focus({ preventScroll: true });
      store.getState().highlight(id);
      return true;
    },
    [store],
  );
}
