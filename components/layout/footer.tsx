import Link from "next/link";
import { Container } from "@/components/ui/container";
import { localizedHref, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";

type Props = { locale: Locale; dict: Dictionary };

type FooterLink = { href: string; label: string };

const linkClass =
  "flex min-h-10 w-fit items-center text-[15px] text-muted transition-colors hover:text-foreground md:min-h-9";

function FooterNav({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {
  return (
    <nav aria-label={title} className="flex min-w-[110px] flex-col md:min-w-[120px]">
      <span className="pb-2 text-[14px] font-bold">{title}</span>
      {links.map((link) => (
        <Link key={link.label} href={link.href} className={linkClass}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

/** Footer from the v3 design: brand + tagline, three link columns, legal row. */
export function Footer({ locale, dict }: Props) {
  const home = localizedHref(locale);
  const f = dict.footer;

  return (
    <footer className="mt-18 border-t border-border leading-[normal] md:mt-0">
      <Container className="flex flex-col gap-8 pt-10 pb-6 md:gap-12 md:pt-14 md:pb-8">
        <div className="flex flex-wrap justify-between gap-x-16 gap-y-10">
          <div className="flex max-w-[360px] flex-[1_1_280px] flex-col gap-3 md:gap-3.5">
            <span className="text-[22px] font-bold ltr:tracking-[-0.03em] md:text-[26px]">
              {dict.brand.name}
            </span>
            <p className="text-[15px] leading-[1.55] text-muted rtl:leading-[1.85]">
              {f.tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-12 gap-y-6 md:gap-x-16 md:gap-y-8">
            <FooterNav
              title={f.product}
              links={[
                { href: `${home}#app`, label: dict.nav.app },
                { href: `${home}#courses`, label: dict.nav.courses },
                { href: `${home}#faq`, label: dict.nav.faq },
              ]}
            />
            <FooterNav
              title={f.company}
              links={[
                { href: `${home}#company`, label: f.about },
                { href: "#", label: f.contact },
              ]}
            />
            <FooterNav
              title={f.account}
              links={[
                { href: localizedHref(locale, "/login"), label: dict.nav.login },
                { href: localizedHref(locale, "/signup"), label: f.signUp },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-border pt-5 text-[14px] text-muted md:gap-y-2 md:pt-6">
          <span>{f.copyright.replace("{brand}", dict.brand.name)}</span>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <Link href="#" className={linkClass.replace("text-[15px] ", "")}>
              {f.terms}
            </Link>
            <Link href="#" className={linkClass.replace("text-[15px] ", "")}>
              {f.privacy}
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
