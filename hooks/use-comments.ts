import { useEffect, useState } from "react";
import { fetchComments } from "@/services/comments";
import type { CommentsResponse } from "@/types/comment";

/**
 * One page of comments. While another page is loading, the previous one stays,
 * so the page below does not jump.
 */
export function useComments(resource: string, locale: string, page: number) {
  const [attempt, setAttempt] = useState(0);
  const key = `${page}:${attempt}`;
  const [result, setResult] = useState<{
    key: string;
    data: CommentsResponse | null;
    failed: boolean;
  }>({ key: "", data: null, failed: false });

  useEffect(() => {
    const controller = new AbortController();
    fetchComments(resource, { locale, page }, controller.signal)
      .then((data) => setResult({ key, data, failed: false }))
      .catch(() => {
        if (controller.signal.aborted) return;
        setResult((last) => ({ key, data: last.data, failed: true }));
      });
    return () => controller.abort();
  }, [resource, locale, page, key]);

  const loading = result.key !== key;

  return {
    data: result.data,
    loading,
    failed: !loading && result.failed,
    retry: () => setAttempt((value) => value + 1),
  };
}
