"use client";

import { useRenderCount } from "@/components/dev/render-meter";
import type { AuthMethod } from "@/types/auth";
import { useAuthForm } from "./auth-form-context";
import { AuthHeading } from "./auth-heading";

type Props = {
  title: string;
  /** The line under the title, for each method. */
  subtitles: Record<AuthMethod, string>;
};

/** A heading whose subtitle follows the Phone / Email switch. */
export function MethodHeading({ title, subtitles }: Props) {
  useRenderCount("Method heading");
  const method = useAuthForm((state) => state.method);

  return <AuthHeading title={title}>{subtitles[method]}</AuthHeading>;
}
