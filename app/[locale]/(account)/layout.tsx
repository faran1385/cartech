import { SiteShell } from "@/components/layout/site-shell";

export default function AccountLayout({ children }: LayoutProps<"/[locale]">) {
  return <SiteShell>{children}</SiteShell>;
}
