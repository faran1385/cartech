"use client";

import { useState } from "react";
import { RenderProbe } from "@/components/dev/render-meter";
import type { CoursesContent } from "@/lib/i18n/server";
import { CategoryChips, type CategoryValue } from "./category-chips";

type Props = {
  labels: CoursesContent["categories"];
};

/** Owns the selected category, so picking one renders nothing else. */
export function CategoryFilter({ labels }: Props) {
  const [category, setCategory] = useState<CategoryValue>("all");

  return (
    <div className="pt-4 md:pt-6">
      <RenderProbe name="Categories" />
      <CategoryChips labels={labels} value={category} onChange={setCategory} />
    </div>
  );
}
