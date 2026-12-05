import { memo, useId, type ReactNode } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
} from "@/components/ui/drawer";
import type { CoursesContent } from "@/lib/i18n/server";

type Props = {
  id: string;
  open: boolean;
  onClose: () => void;
  labels: CoursesContent["filters"];
  /** Already filled in: "Show 24 courses". */
  applyLabel: string;
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col border-border not-first:mt-3 not-first:border-t not-first:pt-3">
      {/* Floated, so the legend sits inside the fieldset, below its border. */}
      <legend className="float-start w-full px-3 py-2 text-sm font-bold text-muted">
        {title}
      </legend>
      <div className="clear-both flex flex-col gap-0.5">{children}</div>
    </fieldset>
  );
}

type FieldsProps = {
  formId: string;
  labels: CoursesContent["filters"];
  onClose: () => void;
};

/**
 * The inputs. Memoized: opening or closing the drawer changes `open` above,
 * but none of these props, so the inputs are not rendered again.
 */
const FilterFields = memo(function FilterFields({
  formId,
  labels,
  onClose,
}: FieldsProps) {
  useRenderCount("Filter fields");

  return (
    <form
      id={formId}
      onSubmit={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <Group title={labels.duration}>
        {Object.entries(labels.durations).map(([value, label]) => (
          <Choice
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
          <Choice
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
        <Choice
          type="checkbox"
          name="preview"
          value="1"
          label={labels.preview}
        />
      </Group>
    </form>
  );
});

/**
 * Duration, rating and preview filters in the side drawer. The inputs stay
 * mounted while it is closed, so the choices are kept; Reset clears them.
 */
export function FilterDrawer({ id, open, onClose, labels, applyLabel }: Props) {
  const formId = useId();

  return (
    <Drawer id={id} label={labels.toggle} open={open} onClose={onClose}>
      <DrawerHeader
        title={labels.toggle}
        closeLabel={labels.close}
        onClose={onClose}
      />
      <DrawerBody>
        <FilterFields formId={formId} labels={labels} onClose={onClose} />
      </DrawerBody>
      <DrawerFooter>
        <div className="flex items-center gap-2">
          <Button
            type="reset"
            form={formId}
            variant="tertiary"
            className="h-12 px-4 text-[15px] text-muted hover:text-foreground"
          >
            {labels.reset}
          </Button>
          <Button
            type="submit"
            form={formId}
            className="h-12 flex-1 text-[15px] font-bold"
          >
            {applyLabel}
          </Button>
        </div>
      </DrawerFooter>
    </Drawer>
  );
}
