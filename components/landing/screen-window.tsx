import type { ReactNode } from "react";

/** Shows the top part of a phone; the rest is cut off by the card's bottom edge. */
export function ScreenWindow({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden
      className="phone-crop flex h-80 justify-center overflow-hidden md:h-[400px]"
    >
      {children}
    </div>
  );
}
