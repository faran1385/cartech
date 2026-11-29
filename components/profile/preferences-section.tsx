"use client";

import { LanguageOptions } from "@/components/layout/language-options";
import { ThemeOptions } from "@/components/layout/theme-options";
import { fieldLabelClass } from "@/components/ui/field";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/server";
import type { ProfileContent } from "@/lib/i18n/server";

type Props = {
  locale: Locale;
  theme: Dictionary["theme"];
  text: ProfileContent["account"]["preferences"];
};

/** Language and theme: the same controls as the mobile menu. */
export function PreferencesSection({ locale, theme, text }: Props) {
  return (
    <>
      <div className="flex flex-col gap-2 md:max-w-[360px]">
        <span className={fieldLabelClass}>{text.language}</span>
        <LanguageOptions
          locale={locale}
          label={text.language}
          // Come back to this tab in the other language.
          query="?tab=account"
        />
      </div>
      <div className="flex flex-col gap-2 md:max-w-[360px]">
        <span className={fieldLabelClass}>{text.theme}</span>
        <ThemeOptions labels={theme} />
      </div>
    </>
  );
}
