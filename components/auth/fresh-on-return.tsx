"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

/**
 * Next keeps the pages you leave alive but hidden. An auth form must not come
 * back with a password still typed or an old success screen, so it starts over.
 */
export function FreshOnReturn({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);

  // The cleanup runs when the page is hidden.
  useLayoutEffect(() => () => setVisit((value) => value + 1), []);

  return <Fragment key={visit}>{children}</Fragment>;
}
