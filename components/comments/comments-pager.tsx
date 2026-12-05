"use client";

import type { RefObject } from "react";
import { Pagination } from "@/components/ui/pagination";
import { scrollToElement } from "@/lib/comments/scroll";
import { useCommentsConfig, useCommentsStoreApi } from "./comments-provider";

type Props = {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
  /** Scrolled to the top of when the page changes. */
  section: RefObject<HTMLElement | null>;
};

export function CommentsPager({ page, totalPages, onPage, section }: Props) {
  const { locale, text } = useCommentsConfig();
  const store = useCommentsStoreApi();

  function select(next: number) {
    onPage(next);
    store.getState().closeBox();
    if (section.current) scrollToElement(section.current, "start");
  }

  return (
    <Pagination
      locale={locale}
      page={page}
      totalPages={totalPages}
      onSelect={select}
      labels={text.pagination}
      className="pt-1 md:pt-2"
    />
  );
}
