import type { ReactNode } from "react";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { Footer } from "./footer";
import { Header } from "./header";

/** Header, page and footer: the frame of every page of the main site. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <>
      <Header locale={locale} dict={dict} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} dict={dict} />
    </>
  );
}
