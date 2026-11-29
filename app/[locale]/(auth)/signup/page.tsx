import type { Metadata } from "next";
import { FreshOnReturn } from "@/components/auth/fresh-on-return";
import { SignupFlow } from "@/components/auth/signup-flow";
import { getAuthContent, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const text = await getAuthContent(await getLocale());
  return { title: text.signup.metaTitle, description: text.aside.text };
}

export default async function SignupPage() {
  const locale = await getLocale();
  const text = await getAuthContent(locale);

  return (
    <FreshOnReturn>
      <SignupFlow locale={locale} text={text} />
    </FreshOnReturn>
  );
}
