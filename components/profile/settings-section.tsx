import { useId, type ReactNode } from "react";

type Props = { title: string; description: string; children: ReactNode };

/** Title and explanation beside (desktop) or above (phones) their controls. */
export function SettingsSection({ title, description, children }: Props) {
  const id = useId();

  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 border-t border-border py-8 first:border-t-0 first:pt-0 md:flex-row md:gap-16 md:py-10 md:first:pt-0"
    >
      <div className="flex flex-col gap-1.5 md:w-[260px] md:flex-none lg:w-[300px]">
        <h2
          id={id}
          className="text-xl leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.5]"
        >
          {title}
        </h2>
        <p className="text-[14px] leading-normal text-muted rtl:leading-[1.8]">
          {description}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-5 md:max-w-[640px]">
        {children}
      </div>
    </section>
  );
}
