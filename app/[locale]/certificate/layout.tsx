import { LightOnly } from "@/components/certificate/light-only";

/**
 * The certificate stands on its own: no header, footer or any way into the
 * site, and always light.
 */
export default function CertificateLayout({
  children,
}: LayoutProps<"/[locale]/certificate">) {
  return (
    <LightOnly>
      <main className="mx-auto w-full max-w-[1100px] px-4 pt-8 pb-16 sm:px-8 sm:pt-14 sm:pb-20 print:max-w-none print:p-0">
        {children}
      </main>
    </LightOnly>
  );
}
