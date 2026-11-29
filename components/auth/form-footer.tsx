import Link from "next/link";
import { textButtonClass } from "./button-class";

type Props = {
  or: string;
  text: string;
  link: { href: string; label: string };
};

/** "or", then the way to the other form. */
export function FormFooter({ or, text, link }: Props) {
  return (
    <>
      <div
        aria-hidden
        className="flex items-center gap-4 text-sm text-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border"
      >
        {or}
      </div>
      <p className="text-center text-[15px] text-muted">
        {text}{" "}
        <Link href={link.href} className={textButtonClass}>
          {link.label}
        </Link>
      </p>
    </>
  );
}
