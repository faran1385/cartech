import { ChevronDown } from "lucide-react";

type Props = { items: { question: string; answer: string }[] };

/** Question list built on <details>, so it needs no JavaScript. The first starts open. */
export function Accordion({ items }: Props) {
  return (
    <div className="flex flex-col border-b border-border">
      {items.map((item, index) => (
        <details
          key={item.question}
          open={index === 0}
          className="group border-t border-border"
        >
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-2 text-[16px] font-bold md:min-h-16 md:text-[18px] md:ltr:tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
            {item.question}
            <ChevronDown
              className="size-5 flex-none text-muted transition-transform group-open:rotate-180"
              strokeWidth={1.75}
              aria-hidden
            />
          </summary>
          <p className="mb-5 max-w-[600px] text-[15px] leading-[1.6] text-muted md:mb-6 md:text-[16px] rtl:leading-[1.85]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
