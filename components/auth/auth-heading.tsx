"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  title: string;
  children?: ReactNode;
  /** Set on steps that replace a form, so screen readers hear where they are. */
  focus?: boolean;
};

export function AuthHeading({ title, children, focus }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focus) heading.current?.focus();
  }, [focus]);

  return (
    <div className="flex flex-col gap-2.5">
      <h1
        ref={heading}
        tabIndex={focus ? -1 : undefined}
        className="text-[28px] leading-[1.1] font-bold outline-none focus-visible:outline-none ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[clamp(28px,3vw,36px)]"
      >
        {title}
      </h1>
      {children && (
        <p className="text-base leading-normal text-muted rtl:leading-[1.7]">
          {children}
        </p>
      )}
    </div>
  );
}
