"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Container } from "@/components/ui/container";
import { TabList, TabPanel } from "@/components/ui/tabs";
import type { Locale } from "@/lib/i18n/config";
import type {
  AuthContent,
  Dictionary,
  ProfileContent,
} from "@/lib/i18n/server";
import { hasFullName } from "@/lib/profile/format";
import { profileTabs, showProfileTab, toProfileTab } from "@/lib/profile/tabs";
import { useAuthStore } from "@/stores/auth";
import type { Profile } from "@/types/profile";
import { CertificatesPanel, type CertificateItem } from "./certificates-panel";
import { CompleteProfilePrompt } from "./complete-profile-prompt";
import { LogoutButton } from "./logout-button";
import { ProfileHeader } from "./profile-header";
import { AccountSkeleton } from "./profile-skeleton";

// The forms, drawers and country picker load only when Account is opened.
const AccountPanel = dynamic(
  () => import("./account-panel").then((module) => module.AccountPanel),
  { loading: () => <AccountSkeleton /> },
);

type Props = {
  locale: Locale;
  initialProfile: Profile;
  certificates: CertificateItem[];
  /** The My courses tab, rendered on the server. */
  courses: ReactNode;
  theme: Dictionary["theme"];
  text: ProfileContent;
  auth: AuthContent;
};

/** The profile page: who you are, then three tabs. Holds the edited profile. */
export function ProfileScreen({
  locale,
  initialProfile,
  certificates,
  courses,
  theme,
  text,
  auth,
}: Props) {
  const id = useId();
  const [profile, setProfile] = useState(initialProfile);
  const tab = toProfileTab(useSearchParams().get("tab"));
  const tabs = useRef<HTMLDivElement>(null);
  // Account stays mounted once opened, so unsaved typing is not lost.
  const [accountOpened, setAccountOpened] = useState(tab === "account");
  if (tab === "account" && !accountOpened) setAccountOpened(true);
  /** Set by "Complete profile" until the name field has taken the cursor. */
  const [wantsName, setWantsName] = useState(false);

  // The header shows the profile link for a logged in user.
  const setUser = useAuthStore((state) => state.setUser);
  const { id: userId, firstName, lastName } = profile;
  useEffect(() => {
    setUser({ id: userId, firstName, lastName });
  }, [setUser, userId, firstName, lastName]);

  const change = (changes: Partial<Profile>) =>
    setProfile((current) => ({ ...current, ...changes }));

  function completeName() {
    setWantsName(true);
    showProfileTab("account");
  }

  /** Buttons inside a panel that switch tabs sit far down: bring the tabs back. */
  function followTabButton(event: MouseEvent) {
    if (!(event.target as Element).closest("[data-show-tab]")) return;
    tabs.current?.scrollIntoView({ block: "nearest" });
    requestAnimationFrame(() =>
      tabs.current
        ?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
        ?.focus({ preventScroll: true }),
    );
  }

  const incomplete = !hasFullName(profile) || !profile.address;
  const logout = {
    locale,
    label: text.logout,
    failed: text.logoutFailed,
  };

  return (
    <div className="pb-14 leading-[normal] md:pb-24">
      <Container className="pt-7 md:pt-[clamp(32px,4vw,56px)]">
        <ProfileHeader
          locale={locale}
          profile={profile}
          fallbackTitle={text.title}
        >
          <LogoutButton {...logout} className="hidden md:flex" />
        </ProfileHeader>
        {incomplete && (
          <CompleteProfilePrompt text={text.prompt} onComplete={completeName} />
        )}
      </Container>

      <div
        ref={tabs}
        className="mt-6 scroll-mt-(--header-height) border-b border-border md:mt-8"
      >
        <Container>
          <TabList
            id={id}
            label={text.tabs.label}
            tabs={profileTabs.map((value) => ({
              value,
              label: text.tabs[value],
            }))}
            value={tab}
            onChange={showProfileTab}
          />
        </Container>
      </div>

      <Container className="pt-7 md:pt-10">
        <div onClick={followTabButton}>
          <TabPanel id={id} value="courses" active={tab === "courses"}>
            {courses}
          </TabPanel>
        </div>
        <TabPanel id={id} value="certificates" active={tab === "certificates"}>
          <CertificatesPanel
            locale={locale}
            certificates={certificates}
            locked={!hasFullName(profile)}
            onAddName={completeName}
            text={text.certificates}
          />
        </TabPanel>
        <TabPanel id={id} value="account" active={tab === "account"}>
          {accountOpened && (
            <>
              <AccountPanel
                locale={locale}
                profile={profile}
                onChange={change}
                focusName={wantsName && tab === "account"}
                onNameFocused={() => setWantsName(false)}
                theme={theme}
                text={text.account}
                auth={auth}
              />
              <LogoutButton
                {...logout}
                className="border-t border-border pt-8 md:hidden"
              />
            </>
          )}
        </TabPanel>
      </Container>
    </div>
  );
}
