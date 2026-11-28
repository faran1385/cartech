import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { CoursesContent } from "@/lib/i18n/server";

type Props = {
  labels: CoursesContent["filters"];
  /** Already filled in: "Show 24 courses". */
  applyLabel: string;
  onApply: () => void;
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-1 text-sm font-bold md:mb-1.5">{title}</legend>
      {children}
    </fieldset>
  );
}

function Option({
  type,
  name,
  value,
  label,
  defaultChecked,
}: {
  type: "checkbox" | "radio";
  name: string;
  value: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] md:min-h-10">
      <input
        type={type}
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="size-5 flex-none accent-brand-action"
      />
      {label}
    </label>
  );
}

/** Duration, rating and preview filters. Native inputs, so Reset is free. */
export function FilterPanel({ labels, applyLabel, onApply }: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
      className="flex flex-col gap-5 rounded-[20px] bg-surface p-5 md:flex-row md:flex-wrap md:items-start md:gap-x-16 md:gap-y-7 md:px-8 md:py-7"
    >
      <Group title={labels.duration}>
        {Object.entries(labels.durations).map(([value, label]) => (
          <Option
            key={value}
            type="checkbox"
            name="duration"
            value={value}
            label={label}
          />
        ))}
      </Group>
      <Group title={labels.rating}>
        {Object.entries(labels.ratings).map(([value, label]) => (
          <Option
            key={value}
            type="radio"
            name="rating"
            value={value}
            label={label}
            defaultChecked={value === "any"}
          />
        ))}
      </Group>
      <Group title={labels.show}>
        <Option
          type="checkbox"
          name="preview"
          value="1"
          label={labels.preview}
        />
      </Group>
      <div className="flex items-center gap-2 md:ms-auto md:gap-3 md:self-end">
        <Button
          type="reset"
          variant="tertiary"
          className="h-12 px-4 text-[15px] text-muted hover:bg-background hover:text-foreground md:h-11"
        >
          {labels.reset}
        </Button>
        <Button
          type="submit"
          className="h-12 flex-1 rounded-[10px] text-[15px] font-bold md:h-11 md:flex-none"
        >
          {applyLabel}
        </Button>
      </div>
    </form>
  );
}
