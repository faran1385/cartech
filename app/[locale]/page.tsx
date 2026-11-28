import type { Metadata } from "next";
import { AppSection } from "@/components/landing/app-section";
import { CompanySection } from "@/components/landing/company-section";
import { CoursesSection } from "@/components/landing/courses-section";
import { DownloadSection } from "@/components/landing/download-section";
import { FaqSection } from "@/components/landing/faq-section";
import { Hero } from "@/components/landing/hero";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { localizedHref } from "@/lib/i18n/config";
import { getDictionary, getLandingContent, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const { title, description } = dict.meta;
  return {
    description,
    openGraph: {
      type: "website",
      title,
      description,
      siteName: dict.brand.name,
      locale: locale === "fa" ? "fa_IR" : "en_US",
    },
  };
}

/** Landing page, in the order the client asked for: app, courses, company, FAQ. */
export default async function LandingPage() {
  const locale = await getLocale();
  const text = await getLandingContent(locale);
  const home = localizedHref(locale);

  return (
    <div className="leading-[normal]">
      <Hero
        text={text.hero}
        screens={text.screens}
        appHref={`${home}#app`}
        coursesHref={`${home}#courses`}
      />
      <AppSection locale={locale} text={text.app} screens={text.screens} />
      <CoursesSection
        locale={locale}
        text={text.courses}
        browseHref={localizedHref(locale, "/courses")}
      />
      <CompanySection text={text.company} />
      <FaqSection text={text.faq} />
      <DownloadSection text={text.download} />
      <ScrollReveal />
    </div>
  );
}
