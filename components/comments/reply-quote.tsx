type Props = {
  name: string;
  /** The answered comment as plain text; one line of it is shown. */
  text: string;
  /** Read after the quote: what pressing it does. */
  hint: string;
  onSelect: () => void;
};

/** The comment being answered, quoted above the reply. Pressing it goes there. */
export function ReplyQuote({ name, text, hint, onSelect }: Props) {
  const excerpt = text.length > 120 ? `${text.slice(0, 120).trimEnd()}…` : text;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex min-h-11 w-full max-w-[640px] min-w-0 cursor-pointer flex-col justify-center rounded-[8px] border-s-[3px] border-brand bg-brand/5 px-3 py-1.5 text-start transition hover:brightness-[0.97] dark:bg-brand/10 dark:hover:brightness-125"
    >
      <span className="max-w-full truncate text-[13px] leading-[1.4] font-bold text-brand-action rtl:leading-[1.7]">
        {name}
      </span>
      <span
        dir="auto"
        className="w-full truncate text-start text-[13px] leading-[1.4] text-muted rtl:leading-[1.7] md:text-[14px]"
      >
        {excerpt}
      </span>
      <span className="sr-only">{hint}</span>
    </button>
  );
}
