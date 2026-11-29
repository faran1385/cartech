import type { ReactNode } from "react";
import { formatPhone, fullName } from "@/lib/profile/format";
import type { Profile } from "@/types/profile";
import { Avatar } from "./avatar";

type Props = {
  locale: string;
  profile: Profile;
  /** Shown when there is no name yet. */
  fallbackTitle: string;
  /** Desktop action at the end of the row. */
  children?: ReactNode;
};

export function ProfileHeader({
  locale,
  profile,
  fallbackTitle,
  children,
}: Props) {
  const { phone, email } = profile;

  return (
    <div className="flex items-center gap-4 md:gap-6">
      <Avatar
        profile={profile}
        className="size-16 text-[22px] md:size-[88px] md:text-[30px]"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 md:gap-1.5">
        <h1 className="text-[26px] leading-[1.1] font-bold wrap-anywhere ltr:tracking-[-0.03em] rtl:leading-[1.4] md:text-[clamp(28px,3vw,36px)]">
          {fullName(profile) || fallbackTitle}
        </h1>
        {(phone || email) && (
          <span className="text-muted md:text-base">
            <bdi dir="ltr" className="tabular break-all">
              {phone ? formatPhone(locale, phone.value) : email?.value}
            </bdi>
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
