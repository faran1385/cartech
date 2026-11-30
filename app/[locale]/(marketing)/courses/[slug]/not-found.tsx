import { SearchX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { localizedHref } from "@/lib/i18n/config";
import { getCourseContent, getLocale } from "@/lib/i18n/server";

export default async function CourseNotFound() {
  const locale = await getLocale();
  const { notFound } = await getCourseContent(locale);

  return (
    <Container className="py-6 md:py-12">
      <EmptyState
        icon={SearchX}
        title={notFound.title}
        titleAs="h1"
        action={{
          href: localizedHref(locale, "/courses"),
          label: notFound.action,
        }}
      >
        {notFound.body}
      </EmptyState>
    </Container>
  );
}
