import { Check } from "lucide-react";
import type { CourseContent } from "@/lib/i18n/server";
import type { CourseDetail } from "@/types/course-detail";
import { CourseHeading } from "./course-heading";

type Props = {
  course: Pick<CourseDetail, "description" | "learn">;
  text: CourseContent["about"];
};

export function AboutSection({ course, text }: Props) {
  return (
    <section id="about" className="flex flex-col gap-4 md:gap-6">
      <CourseHeading>{text.title}</CourseHeading>
      <div className="flex max-w-[680px] flex-col gap-3.5 leading-[1.65] rtl:leading-[1.9] md:gap-4 md:text-[17px]">
        {course.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="flex flex-col gap-3 pt-2">
        <h3 className="text-[17px] font-bold md:text-[18px]">{text.learn}</h3>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-8 gap-y-2.5 md:gap-y-2">
          {course.learn.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 leading-[1.5] rtl:leading-[1.7] md:text-base"
            >
              <span className="flex size-[22px] flex-none items-center justify-center rounded-full bg-brand-tint text-brand-action md:size-6">
                <Check className="size-3.5" strokeWidth={2.25} aria-hidden />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
