type Props = { title: string; count: string };

/** "My courses · 3 courses" above a tab's list. */
export function PanelHeading({ title, count }: Props) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h2 className="text-2xl leading-[1.1] font-bold ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[28px]">
        {title}
      </h2>
      <span className="tabular text-[14px] text-muted md:text-[15px]">
        {count}
      </span>
    </div>
  );
}
