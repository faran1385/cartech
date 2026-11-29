import type { Metadata } from "next";
import { BasketScreen } from "@/components/basket/basket-screen";
import { getBasketContent, getLocale } from "@/lib/i18n/server";
import mock from "@/mocks/basket.json";

export async function generateMetadata(): Promise<Metadata> {
  const text = await getBasketContent(await getLocale());
  return {
    title: text.metaTitle,
    description: text.metaDescription,
    // Each visitor's own basket: nothing for search engines.
    robots: { index: false, follow: false },
  };
}

export default async function BasketPage() {
  const locale = await getLocale();
  const text = await getBasketContent(locale);

  return <BasketScreen locale={locale} text={text} demoCourseIds={mock.demo} />;
}
