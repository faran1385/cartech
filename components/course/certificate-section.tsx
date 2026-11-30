import { Award, Check } from "lucide-react";
import type { CourseContent } from "@/lib/i18n/server";
import { CourseHeading } from "./course-heading";

/** What a student receives on completing the course. */
export function CertificateSection({
  text,
}: {
  text: CourseContent["certificate"];
}) {
  return (
    <section
      id="certificate"
      className="flex flex-col gap-4 rounded-[20px] bg-surface p-6 md:gap-5 md:rounded-3xl md:p-[clamp(28px,4vw,44px)]"
    >
      <Award
        className="size-9 text-brand-action"
        strokeWidth={1.5}
        aria-hidden
      />
      <div className="flex flex-col gap-2.5 md:gap-3">
        <CourseHeading>{text.title}</CourseHeading>
        <p className="max-w-[600px] leading-[1.6] text-muted rtl:leading-[1.85] md:text-[17px]">
          {text.body}
        </p>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-x-6 gap-y-2.5 pt-1 md:gap-y-3">
        {text.items.map((item) => (
          <li
            key={item}
            className="flex items-start gap-3 leading-[1.45] rtl:leading-[1.7] md:text-base"
          >
            <span className="flex size-[22px] flex-none items-center justify-center rounded-full bg-background text-brand-action md:size-6">
              <Check className="size-3.5" strokeWidth={2.25} aria-hidden />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
