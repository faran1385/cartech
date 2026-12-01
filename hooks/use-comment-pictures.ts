"use client";

import { useEffect, useRef, useState } from "react";
import { isCommentImage } from "@/lib/comments/limits";
import { uploadCommentImage } from "@/services/comments";

export type CommentPicture = {
  id: number;
  name: string;
  /** Local copy, shown from the moment the file is chosen. */
  preview: string;
  /** Address from the server; null while the upload is still running. */
  src: string | null;
};

/** What has to be stopped and freed when a picture goes. */
type Held = { controller: AbortController; preview: string };

function release(held: Held) {
  held.controller.abort();
  URL.revokeObjectURL(held.preview);
}

/**
 * The pictures attached to a comment that is being written. `initial` gives the
 * ones a comment already has, when it is being edited.
 */
export function useCommentPictures(
  initial?: () => { name: string; src: string }[],
) {
  const [pictures, setPictures] = useState<CommentPicture[]>(
    // Their ids count down, so new uploads never share one.
    () =>
      initial?.().map(({ name, src }, index) => ({
        id: -index - 1,
        name,
        preview: src,
        src,
      })) ?? [],
  );
  const [problem, setProblem] = useState<"imageInvalid" | "imageError" | null>(
    null,
  );
  const held = useRef(new Map<number, Held>());
  const count = useRef(0);

  // A closed reply box takes its uploads with it.
  useEffect(() => {
    const map = held.current;
    return () => {
      map.forEach(release);
      map.clear();
    };
  }, []);

  function drop(id: number) {
    const item = held.current.get(id);
    if (item) release(item);
    held.current.delete(id);
    setPictures((list) => list.filter((picture) => picture.id !== id));
  }

  async function add(file: File) {
    setProblem(null);
    if (!isCommentImage(file)) {
      setProblem("imageInvalid");
      return;
    }
    const id = ++count.current;
    const controller = new AbortController();
    const preview = URL.createObjectURL(file);
    held.current.set(id, { controller, preview });
    setPictures((list) => [
      ...list,
      { id, name: file.name, preview, src: null },
    ]);
    try {
      const { src } = await uploadCommentImage(file, controller.signal);
      setPictures((list) =>
        list.map((picture) =>
          picture.id === id ? { ...picture, src } : picture,
        ),
      );
    } catch {
      // Cancelled on purpose: there is nothing to report.
      if (controller.signal.aborted) return;
      drop(id);
      setProblem("imageError");
    }
  }

  /** Removes an attached picture, or cancels one that is still uploading. */
  function remove(id: number) {
    setProblem(null);
    drop(id);
  }

  function clear() {
    held.current.forEach(release);
    held.current.clear();
    setPictures([]);
    setProblem(null);
  }

  return {
    pictures,
    problem,
    uploading: pictures.some((picture) => !picture.src),
    add,
    remove,
    clear,
  };
}
