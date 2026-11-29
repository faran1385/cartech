/**
 * Shared look of 52px form fields. The border colour is the focus cue (like the
 * header search), so the global outline is off on the inputs themselves.
 */
export const fieldBoxClass =
  "rounded-lg border bg-background transition-colors";

export const fieldIdleClass =
  "border-border hover:border-brand focus-within:border-brand";

export const fieldErrorClass = "border-error";

export const fieldInputClass =
  "h-[50px] w-full min-w-0 bg-transparent px-4 text-base text-foreground outline-none placeholder:text-muted focus-visible:outline-none";

export const fieldLabelClass = "text-sm font-medium";
