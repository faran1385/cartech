"use client";

import { ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { RenderProbe } from "@/components/dev/render-meter";
import { Dropdown } from "@/components/ui/dropdown";
import type { CoursesContent } from "@/lib/i18n/server";
import { controlClass } from "./control-class";

type SortValue = keyof CoursesContent["sort"]["options"];

type Props = {
  text: CoursesContent["sort"];
};

/** Owns the sort choice, so changing it renders nothing else in the toolbar. */
export function SortControl({ text }: Props) {
  const [sort, setSort] = useState<SortValue>("popular");
  const options = (Object.keys(text.options) as SortValue[]).map((value) => ({
    value,
    label: text.options[value],
  }));

  return (
    <>
      <RenderProbe name="Sort" />
      <Dropdown
        label={text.label}
        options={options}
        value={sort}
        onChange={setSort}
        className="flex-1 md:flex-none"
        triggerClassName={controlClass}
      >
        <ArrowUpDown className="size-[18px]" strokeWidth={1.75} aria-hidden />
        <span>
          {text.label}
          {/* Phones only have room for the label. */}
          <span className="hidden md:inline">: {text.options[sort]}</span>
        </span>
      </Dropdown>
    </>
  );
}
