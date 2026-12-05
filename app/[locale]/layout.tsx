import type { Metadata } from "next";
import localFont from "next/font/local";
import { RenderMeter } from "@/components/dev/render-meter";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { StoreHydrator } from "@/components/layout/store-hydrator";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { PlayerHost } from "@/components/player/player-host";
import { Suspense } from "react";
import { getDir, locales } from "@/lib/i18n/config";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import "../globals.css";

// Self-hosted (no build-time network dependency). Roboto is the Latin face,
// Vazirmatn the Farsi face. Files come from the Fontsource packages.
const roboto = localFont({
  variable: "--font-roboto",
  display: "swap",
  src: [
    { path: "../fonts/roboto-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/roboto-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/roboto-latin-700-normal.woff2", weight: "700" },
  ],
});

const vazirmatn = localFont({
  variable: "--font-vazirmatn",
  display: "swap",
  src: [
    { path: "../fonts/vazirmatn-arabic-400-normal.woff2", weight: "400" },
    { path: "../fonts/vazirmatn-arabic-500-normal.woff2", weight: "500" },
    { path: "../fonts/vazirmatn-arabic-700-normal.woff2", weight: "700" },
  ],
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(await getLocale());
  return {
    title: { default: dict.meta.title, template: `%s | ${dict.meta.title}` },
    description: dict.meta.description,
  };
}

export default async function RootLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={getDir(locale)}
      className={`${roboto.variable} ${vazirmatn.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <StoreHydrator />
          <SmoothScroll />
          {/* Header and footer come from each route group's layout. */}
          {children}
          {/* Reads the address, which not every prerendered page knows yet. */}
          <Suspense>
            <PlayerHost locale={locale} />
          </Suspense>
          {/* Dev only: render counts (components/dev/render-meter.tsx). */}
          <RenderMeter />
        </ThemeProvider>
      </body>
    </html>
  );
}
