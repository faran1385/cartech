"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {iconButtonClass} from "@/components/ui/icon-button";
import {cn} from "@/lib/cn";
import {locales, type Locale} from "@/lib/i18n/config";
import {rememberLocale, switchLocalePath} from "@/lib/i18n/switch";

type Props = {
    locale: Locale;
    label: string;
};

/** Shows the current language code (EN / FA) like the design; clicking switches to the other language. */
export function LanguageSwitcher({locale, label}: Props) {
    const pathname = usePathname();
    const target = locales.find((l) => l !== locale) ?? locale;

    return (
        <Link
            href={switchLocalePath(pathname, target)}
            hrefLang={target}
            aria-label={label}
            onClick={() => rememberLocale(target)}
            className={cn(iconButtonClass, `px-3 ${locale === "fa" ? "pt-1.5" : ""} text-[15px] font-medium`) }
        >
            {locale.toUpperCase()}
        </Link>
    );
}
