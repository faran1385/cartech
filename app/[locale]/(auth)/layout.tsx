import { AuthAside } from "@/components/auth/auth-aside";
import { AuthHeader } from "@/components/auth/auth-header";
import {
  getAuthContent,
  getDictionary,
  getLandingContent,
  getLocale,
} from "@/lib/i18n/server";

export default async function AuthLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const [dict, text, landing] = await Promise.all([
    getDictionary(locale),
    getAuthContent(locale),
    getLandingContent(locale),
  ]);

  return (
    <>
      <AuthHeader locale={locale} dict={dict} />
      <main className="flex flex-1 leading-[normal]">
        <div className="flex min-w-0 flex-1 justify-center px-6 pt-7 pb-12 min-[900px]:items-center min-[900px]:px-8 min-[900px]:pt-12 min-[900px]:pb-16">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
        <AuthAside text={text.aside} screens={landing.screens} />
      </main>
    </>
  );
}
