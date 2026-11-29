import { SiteShell } from "@/components/layout/site-shell";

export default function MarketingLayout({
  children,
}: LayoutProps<"/[locale]">) {
  return <SiteShell>{children}</SiteShell>;
}
