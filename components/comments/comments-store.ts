import { createStore, type StoreApi } from "zustand/vanilla";
import type { Comment, CommentEditResponse } from "@/types/comment";

const HIGHLIGHT_MS = 1800;

/** The one reply or edit box that is open. */
export type OpenBox = { kind: "reply" | "edit"; id: string };

export type CommentsState = {
  box: OpenBox | null;
  /** Threads whose folded replies are showing. */
  expanded: ReadonlySet<string>;
  /** Changes saved in this visit; the mock server does not keep them. */
  edits: Record<string, CommentEditResponse | undefined>;
  /** Comments posted in this visit, by the thread they belong to. */
  posted: Record<string, Comment[] | undefined>;
  /** Threads started in this visit, oldest first. */
  started: string[];
  postedCount: number;
  highlighted: string | null;
  /** A comment to bring into view once it is on the page. */
  target: string | null;
  announcement: string;
  toggleReply: (id: string) => void;
  startEdit: (id: string) => void;
  closeBox: () => void;
  toggleThread: (threadId: string) => void;
  expandThread: (threadId: string) => void;
  addPosted: (threadId: string, comment: Comment) => void;
  saveEdit: (saved: CommentEditResponse) => void;
  highlight: (id: string) => void;
  setTarget: (id: string | null) => void;
  announce: (message: string) => void;
};

export type CommentsStore = StoreApi<CommentsState>;

/**
 * Everything about one comments section that more than one part of it cares
 * about. Each part subscribes to the one slice it shows, so a change renders
 * only the parts that show it.
 */
export function createCommentsStore(): CommentsStore {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return createStore<CommentsState>()((set) => ({
    box: null,
    expanded: new Set<string>(),
    edits: {},
    posted: {},
    started: [],
    postedCount: 0,
    highlighted: null,
    target: null,
    announcement: "",
    toggleReply: (id) =>
      set((state) => ({
        box:
          state.box?.kind === "reply" && state.box.id === id
            ? null
            : { kind: "reply", id },
      })),
    startEdit: (id) => set({ box: { kind: "edit", id } }),
    closeBox: () => set((state) => (state.box ? { box: null } : state)),
    toggleThread: (threadId) =>
      set((state) => {
        const next = new Set(state.expanded);
        if (!next.delete(threadId)) next.add(threadId);
        return { expanded: next };
      }),
    expandThread: (threadId) =>
      set((state) =>
        state.expanded.has(threadId)
          ? state
          : { expanded: new Set(state.expanded).add(threadId) },
      ),
    addPosted: (threadId, comment) =>
      set((state) => ({
        posted: {
          ...state.posted,
          [threadId]: [...(state.posted[threadId] ?? []), comment],
        },
        started:
          threadId === comment.id ? [...state.started, threadId] : state.started,
        postedCount: state.postedCount + 1,
      })),
    saveEdit: (saved) =>
      set((state) => ({ edits: { ...state.edits, [saved.id]: saved } })),
    highlight: (id) => {
      clearTimeout(timer);
      set({ highlighted: id });
      timer = setTimeout(() => set({ highlighted: null }), HIGHLIGHT_MS);
    },
    setTarget: (target) => set({ target }),
    announce: (announcement) => set({ announcement }),
  }));
}
