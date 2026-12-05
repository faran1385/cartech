import { create } from "zustand";

type CommentTotalState = {
  /** How many comments a lesson has, once its list has loaded. */
  total: { of: string; value: number } | null;
  report: (of: string, value: number) => void;
};

/**
 * Carries the comment count to the tab that shows it, so the count changing
 * does not re-render the page that holds both (see lesson-extras.tsx).
 */
export const useCommentTotalStore = create<CommentTotalState>()((set) => ({
  total: null,
  report: (of, value) => set({ total: { of, value } }),
}));
