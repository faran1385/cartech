import type { ReactNode } from "react";

/**
 * Puts `children` in bold where a message has `token`, so the number in
 * "You answered {summary} questions." can stand out without splitting the
 * sentence into pieces a translator has to reassemble.
 */
export function Emphasis({
  template,
  token,
  children,
}: {
  template: string;
  token: string;
  children: ReactNode;
}) {
  const [before, ...rest] = template.split(token);
  return (
    <>
      {before}
      <strong className="font-bold text-foreground">{children}</strong>
      {rest.join(token)}
    </>
  );
}
