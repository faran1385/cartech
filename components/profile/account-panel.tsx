"use client";

import type { Locale } from "@/lib/i18n/config";
import type {
  AuthContent,
  Dictionary,
  ProfileContent,
} from "@/lib/i18n/server";
import type { Profile } from "@/types/profile";
import { AvatarField } from "./avatar-field";
import { BillingForm } from "./billing-form";
import { ContactSection } from "./contact-section";
import { PasswordSection } from "./password-section";
import { PersonalInfoForm } from "./personal-info-form";
import { PreferencesSection } from "./preferences-section";
import { SettingsSection } from "./settings-section";

type Props = {
  locale: Locale;
  profile: Profile;
  onChange: (changes: Partial<Profile>) => void;
  /** Move the cursor to the first name field. */
  focusName: boolean;
  onNameFocused: () => void;
  theme: Dictionary["theme"];
  text: ProfileContent["account"];
  auth: AuthContent;
};

export function AccountPanel({
  locale,
  profile,
  onChange,
  focusName,
  onNameFocused,
  theme,
  text,
  auth,
}: Props) {
  return (
    <div>
      <SettingsSection
        title={text.personal.title}
        description={text.personal.text}
      >
        <AvatarField
          profile={profile}
          onChange={(avatarUrl) => onChange({ avatarUrl })}
          text={text.avatar}
          errors={auth.errors}
        />
        <PersonalInfoForm
          profile={profile}
          onSaved={onChange}
          focusName={focusName}
          onNameFocused={onNameFocused}
          text={text}
          errors={auth.errors}
        />
      </SettingsSection>

      <SettingsSection
        title={text.contact.title}
        description={text.contact.text}
      >
        <ContactSection
          locale={locale}
          profile={profile}
          onVerified={(method, contact) => onChange({ [method]: contact })}
          text={text.contact}
          auth={auth}
        />
      </SettingsSection>

      <SettingsSection
        title={text.billing.title}
        description={text.billing.text}
      >
        <BillingForm
          profile={profile}
          onSaved={onChange}
          text={text}
          errors={auth.errors}
        />
      </SettingsSection>

      <SettingsSection
        title={text.password.title}
        description={text.password.text}
      >
        <PasswordSection
          username={profile.phone?.value ?? profile.email?.value ?? ""}
          text={text.password}
          auth={auth}
        />
      </SettingsSection>

      <SettingsSection
        title={text.preferences.title}
        description={text.preferences.text}
      >
        <PreferencesSection
          locale={locale}
          theme={theme}
          text={text.preferences}
        />
      </SettingsSection>
    </div>
  );
}
