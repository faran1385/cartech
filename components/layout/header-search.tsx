"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/cn";

type Props = {
  /** Where the form goes, already locale-prefixed: "/en/courses". Sends ?search=... */
  action: string;
  label: string;
  placeholder: string;
  className?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
};

type ViewProps = Props & { defaultValue: string };

function SearchFieldView({
  action,
  label,
  placeholder,
  className,
  autoFocus,
  onSubmit,
  defaultValue,
}: ViewProps) {
  return (
    <Form
      action={action}
      role="search"
      onSubmit={onSubmit}
      className={cn("relative", className)}
    >
      <span className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-muted">
        <Search className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <input
        // Remount when the URL query changes so the field shows the current search.
        key={defaultValue}
        type="search"
        name="search"
        defaultValue={defaultValue}
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        autoFocus={autoFocus}
        // The border colour is the focus cue, so the global outline is off here.
        // 16px on mobile stops iOS from zooming in on focus.
        className="search-input h-11 w-full rounded-md border border-border bg-surface ps-[42px] pe-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted focus:border-brand focus-visible:outline-none md:text-[15px]"
      />
    </Form>
  );
}

function SearchFieldWithQuery(props: Props) {
  const query = useSearchParams().get("search") ?? "";
  return <SearchFieldView {...props} defaultValue={query} />;
}

/**
 * Header search. Submitting goes to the course list with ?search=...
 * Reading the URL needs a Suspense boundary so the rest of the page stays static.
 */
export function HeaderSearch(props: Props) {
  return (
    <Suspense fallback={<SearchFieldView {...props} defaultValue="" />}>
      <SearchFieldWithQuery {...props} />
    </Suspense>
  );
}
