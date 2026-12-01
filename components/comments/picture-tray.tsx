import { LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import type { CommentPicture } from "@/hooks/use-comment-pictures";
import type { CourseContent } from "@/lib/i18n/server";

type Props = {
  pictures: CommentPicture[];
  labels: CourseContent["comments"]["editor"];
  onRemove: (id: number) => void;
};

/**
 * The attached pictures, under the text. Each has a button that removes it, or
 * cancels it while it is still uploading.
 */
export function PictureTray({ pictures, labels, onRemove }: Props) {
  const uploading = pictures.some((picture) => !picture.src);

  return (
    <>
      <span role="status" className="sr-only">
        {uploading ? labels.uploading : ""}
      </span>
      {pictures.length > 0 && (
        <ul
          aria-label={labels.pictures}
          className="flex flex-wrap gap-3 px-4 pt-1 pb-2"
        >
          {pictures.map((picture) => {
            const action = (
              picture.src ? labels.imageRemove : labels.imageCancel
            ).replace("{name}", picture.name);
            return (
              <li
                key={picture.id}
                className="relative size-24 overflow-hidden rounded-[10px] border border-border bg-surface"
              >
                <Image
                  src={picture.preview}
                  alt={picture.name}
                  fill
                  // A local file: there is nothing for the server to resize.
                  unoptimized
                  className="object-cover"
                />
                {!picture.src && (
                  <span className="absolute inset-0 flex items-center justify-center bg-background/70">
                    <LoaderCircle
                      className="size-6 animate-spin text-foreground"
                      aria-hidden
                    />
                  </span>
                )}
                <button
                  type="button"
                  aria-label={action}
                  title={action}
                  onClick={() => onRemove(picture.id)}
                  className="group absolute end-0 top-0 flex size-11 cursor-pointer items-start justify-end p-1"
                >
                  <span className="flex size-7 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors group-hover:text-error">
                    <X className="size-4" strokeWidth={2} aria-hidden />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
