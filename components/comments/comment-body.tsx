import Image from "next/image";
import { memo } from "react";
import { cn } from "@/lib/cn";
import { isSafeHref, isSafeImage } from "@/lib/comments/rich-text";
import { splitTimestamps } from "@/lib/comments/timestamps";
import type { RichBlock, RichText } from "@/types/comment";

/** For comments on a video: times in the text become buttons. */
export type Timestamps = {
  duration: number;
  /** "Jump to {time}" */
  label: string;
  onSelect: (seconds: number) => void;
};

function Text({ text, times }: { text: string; times?: Timestamps }) {
  if (!times) return text;
  return splitTimestamps(text, times.duration).map((part, index) => {
    const { seconds } = part;
    if (seconds === undefined) return part.text;
    return (
      <button
        key={index}
        type="button"
        title={times.label.replace("{time}", part.text)}
        onClick={() => times.onSelect(seconds)}
        className="tabular mx-0.5 inline-flex h-[26px] cursor-pointer items-center rounded-sm bg-brand/5 px-2 align-baseline text-[14px] font-bold text-brand-action transition-colors hover:bg-brand/15 md:h-6 dark:bg-brand/10"
      >
        <bdi dir="ltr">{part.text}</bdi>
      </button>
    );
  });
}

function Runs({ runs, times }: { runs: RichText[]; times?: Timestamps }) {
  return runs.map((run, index) => {
    const linked = run.href && isSafeHref(run.href);
    // A time inside a link stays part of the link.
    let node = <Text text={run.text} times={linked ? undefined : times} />;
    if (run.italic) node = <em>{node}</em>;
    if (run.bold) node = <strong className="font-bold">{node}</strong>;
    if (linked) {
      node = (
        <a
          href={run.href}
          target="_blank"
          rel="nofollow ugc noopener noreferrer"
          className="text-brand-action underline underline-offset-2"
        >
          {node}
        </a>
      );
    }
    return <span key={index}>{node}</span>;
  });
}

type Props = {
  body: RichBlock[];
  photoLabel: string;
  timestamps?: Timestamps;
};

/**
 * A comment's formatted text. Direction follows what each part is written in.
 * Memoized: its row being highlighted or opening a reply box changes none of
 * these props, so the text is not drawn again.
 */
export const CommentBody = memo(function CommentBody({
  body,
  photoLabel,
  timestamps,
}: Props) {
  return (
    <div className="flex max-w-[640px] flex-col gap-2 leading-[1.6] break-words rtl:leading-[1.85] md:text-base">
      {body.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p
              key={index}
              dir="auto"
              className={cn(block.align && "text-center")}
            >
              <Runs runs={block.children} times={timestamps} />
            </p>
          );
        }
        if (block.type === "list") {
          return (
            <ul
              key={index}
              dir="auto"
              className={cn(
                "list-disc ps-5",
                block.align && "list-inside text-center",
              )}
            >
              {block.items.map((runs, item) => (
                <li key={item}>
                  <Runs runs={runs} times={timestamps} />
                </li>
              ))}
            </ul>
          );
        }
        return isSafeImage(block.src) ? (
          <div key={index} className="relative h-48 w-full max-w-sm md:h-60">
            <Image
              src={block.src}
              alt={photoLabel}
              fill
              // Uploaded by people, from addresses not known in advance.
              unoptimized
              className="rounded-md object-contain ltr:object-left rtl:object-right"
            />
          </div>
        ) : null;
      })}
    </div>
  );
});
