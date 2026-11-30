import type { ReactNode, Ref } from "react";

type Props = {
  scene: ReactNode;
  title: string;
  children: ReactNode;
  action: ReactNode;
  /** To move focus to the title when the section appears by itself. */
  titleRef?: Ref<HTMLHeadingElement>;
};

/** An empty section told by the character: his scene, then what to do. */
export function SceneMessage({
  scene,
  title,
  children,
  action,
  titleRef,
}: Props) {
  return (
    <section className="mx-auto flex max-w-[560px] flex-col items-center gap-6 text-center">
      {scene}
      <div className="flex max-w-[480px] flex-col gap-3">
        <h2
          ref={titleRef}
          tabIndex={-1}
          className="text-[clamp(24px,3vw,36px)] leading-[1.15] font-bold outline-none ltr:tracking-[-0.03em] rtl:leading-[1.5]"
        >
          {title}
        </h2>
        <p className="text-[17px] leading-[1.6] text-balance text-muted rtl:leading-[1.85]">
          {children}
        </p>
      </div>
      {action}
    </section>
  );
}
