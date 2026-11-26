import type { ReactNode } from "react";

/**
 * Shows the top part of a phone; the rest is cut off by the card's bottom edge.
 * The mobile fade starts low so the animated screen stays readable.
 */
export function ScreenWindow({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden
      className="phone-crop flex h-80 justify-center overflow-hidden [--crop-fade:84%] md:h-[400px]"
    >
      {children}
    </div>
  );
}
