import Image from "next/image";
import { isSafeHref, isSafeImage } from "@/lib/comments/rich-text";
import type { RichBlock, RichText } from "@/types/comment";

function Runs({ runs }: { runs: RichText[] }) {
  return runs.map((run, index) => {
    let node = <>{run.text}</>;
    if (run.italic) node = <em>{node}</em>;
    if (run.bold) node = <strong className="font-bold">{node}</strong>;
    if (run.href && isSafeHref(run.href)) {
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

/** A comment's formatted text. Direction follows what each part is written in. */
export function CommentBody({
  body,
  photoLabel,
}: {
  body: RichBlock[];
  photoLabel: string;
}) {
  return (
    <div className="flex max-w-[640px] flex-col gap-2 leading-[1.6] break-words rtl:leading-[1.85] md:text-base">
      {body.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index} dir="auto">
              <Runs runs={block.children} />
            </p>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} dir="auto" className="list-disc ps-5">
              {block.items.map((runs, item) => (
                <li key={item}>
                  <Runs runs={runs} />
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
}
