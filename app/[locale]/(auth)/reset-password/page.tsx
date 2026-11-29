import type { Metadata } from "next";
import { FreshOnReturn } from "@/components/auth/fresh-on-return";
import { ResetFlow } from "@/components/auth/reset-flow";
import { getAuthContent, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const text = await getAuthContent(await getLocale());
  return { title: text.reset.metaTitle, description: text.aside.text };
}

export default async function ResetPasswordPage() {
  const locale = await getLocale();
  const text = await getAuthContent(locale);

  return (
    <FreshOnReturn>
      <ResetFlow locale={locale} text={text} />
    </FreshOnReturn>
  );
}
