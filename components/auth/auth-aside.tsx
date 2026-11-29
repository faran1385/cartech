import { cn } from "@/lib/cn";
import type { AuthContent } from "@/lib/i18n/server";

/** Wide screens only: what the account is for, with a glimpse of the app. */
export function AuthAside({ text }: { text: AuthContent["aside"] }) {
  const { screen } = text;

  return (
    <aside
      aria-hidden
      className="me-8 mb-8 hidden min-h-[640px] min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-[28px] bg-surface min-[900px]:flex"
    >
      <div className="flex max-w-[480px] flex-col gap-3.5 px-[clamp(32px,4vw,56px)] pt-[clamp(32px,4vw,56px)]">
        <p className="text-[clamp(26px,2.4vw,32px)] leading-[1.12] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4]">
          {text.title}
        </p>
        <p className="text-[17px] leading-[1.55] text-muted rtl:leading-[1.8]">
          {text.text}
        </p>
      </div>
      <div className="mt-10 flex h-[360px] w-[264px] flex-col gap-[18px] self-center rounded-t-[40px] border-8 border-b-0 border-screen bg-background px-[18px] pt-6">
        <span className="text-[13px] font-medium text-muted">
          {screen.label}
        </span>
        <span className="text-xl leading-[1.2] font-bold ltr:tracking-[-0.02em] rtl:leading-[1.4]">
          {screen.question}
        </span>
        <div className="flex flex-col gap-2.5">
          {screen.options.map((option, index) => (
            <span
              key={option}
              className={cn(
                "flex h-[52px] items-center rounded-lg border px-4 text-[15px]",
                index === 0
                  ? "border-brand bg-brand-tint font-bold"
                  : "border-border font-medium",
              )}
            >
              {option}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
