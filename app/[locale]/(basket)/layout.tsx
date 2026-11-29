import { SiteShell } from "@/components/layout/site-shell";

export default function BasketLayout({ children }: LayoutProps<"/[locale]">) {
  return <SiteShell>{children}</SiteShell>;
}
