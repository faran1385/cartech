import type { Metadata } from "next";
import { FreshOnReturn } from "@/components/auth/fresh-on-return";
import { LoginForm } from "@/components/auth/login-form";
import { getAuthContent, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const text = await getAuthContent(await getLocale());
  return { title: text.login.metaTitle, description: text.aside.text };
}

export default async function LoginPage() {
  const locale = await getLocale();
  const text = await getAuthContent(locale);

  return (
    <FreshOnReturn>
      <LoginForm locale={locale} text={text} />
    </FreshOnReturn>
  );
}
