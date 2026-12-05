"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { useStore } from "zustand";
import type { Locale } from "@/lib/i18n/config";
import type { CourseContent } from "@/lib/i18n/server";
import { editComment, postComment } from "@/services/comments";
import { usePlaybackStore } from "@/stores/playback";
import type { RichBlock } from "@/types/comment";
import type { Timestamps } from "./comment-body";
import {
  createCommentsStore,
  type CommentsState,
  type CommentsStore,
} from "./comments-store";

type Parent = { threadId: string; id: string };

/** What stays the same for the life of a section. Never changes while it is open. */
export type CommentsConfig = {
  locale: Locale;
  text: CourseContent["comments"];
  /** For comments on a video. */
  video: boolean;
  timestamps: Timestamps | undefined;
  post: (body: RichBlock[], parent: Parent | null) => Promise<void>;
  save: (id: string, body: RichBlock[]) => Promise<void>;
};

const ConfigContext = createContext<CommentsConfig | null>(null);
const StoreContext = createContext<CommentsStore | null>(null);

type Props = {
  locale: Locale;
  /** API path of these comments, such as "/courses/{slug}/comments". */
  resource: string;
  text: CourseContent["comments"];
  videoDuration?: number;
  setPage: Dispatch<SetStateAction<number>>;
  children: ReactNode;
};

export function CommentsProvider({
  locale,
  resource,
  text,
  videoDuration,
  setPage,
  children,
}: Props) {
  const [store] = useState(createCommentsStore);

  const config = useMemo<CommentsConfig>(
    () => ({
      locale,
      text,
      video: videoDuration !== undefined,
      timestamps:
        videoDuration !== undefined
          ? {
              duration: videoDuration,
              label: text.jumpTo,
              onSelect: usePlaybackStore.getState().jumpTo,
            }
          : undefined,
      async post(body, parent) {
        const comment = await postComment(resource, {
          parentId: parent?.id ?? null,
          body,
        });
        const threadId = parent?.threadId ?? comment.id;
        const state = store.getState();
        state.addPosted(threadId, comment);
        state.announce(text.posted);
        if (parent) {
          // The reply must not land in the folded part.
          state.expandThread(threadId);
          state.closeBox();
        } else {
          setPage(1);
        }
        state.setTarget(comment.id);
      },
      async save(id, body) {
        const saved = await editComment(resource, id, body);
        const state = store.getState();
        state.saveEdit(saved);
        state.closeBox();
        state.announce(text.saved);
        state.setTarget(id);
      },
    }),
    [locale, resource, text, videoDuration, setPage, store],
  );

  return (
    <StoreContext value={store}>
      <ConfigContext value={config}>{children}</ConfigContext>
    </StoreContext>
  );
}

export function useCommentsConfig() {
  const config = useContext(ConfigContext);
  if (!config) throw new Error("Used outside <CommentsProvider>");
  return config;
}

export function useCommentsStoreApi() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Used outside <CommentsProvider>");
  return store;
}

/** Re-renders only when what `selector` picks changes. */
export function useCommentsStore<T>(selector: (state: CommentsState) => T): T {
  return useStore(useCommentsStoreApi(), selector);
}
