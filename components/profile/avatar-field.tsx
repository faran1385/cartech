"use client";

import { Camera, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { useSubmit } from "@/hooks/use-submit";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { AVATAR_TYPES, isAvatarFile } from "@/lib/profile/validation";
import { removeAvatar, uploadAvatar } from "@/services/profile";
import type { Profile } from "@/types/profile";
import { Avatar } from "./avatar";

type Props = {
  profile: Profile;
  onChange: (avatarUrl: string | null) => void;
  text: ProfileContent["account"]["avatar"];
  errors: AuthContent["errors"];
};

/** Current photo with Upload and Remove. Both save immediately. */
export function AvatarField({ profile, onChange, text, errors }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [rejected, setRejected] = useState(false);
  const request = useSubmit();

  function pick(file: File | undefined) {
    if (!file) return;
    request.clear();
    if (!isAvatarFile(file)) return setRejected(true);
    setRejected(false);
    void request.run(async () => {
      onChange((await uploadAvatar(file)).avatarUrl);
    });
  }

  const error =
    rejected || request.failure === "invalid_image"
      ? text.invalid
      : request.failure && errors.generic;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4 md:gap-5">
        <Avatar
          profile={profile}
          alt={text.alt}
          className="size-[72px] text-2xl md:size-[88px] md:text-[30px]"
        />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <input
            ref={input}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            hidden
            onChange={(event) => {
              pick(event.target.files?.[0]);
              // So choosing the same file again still counts.
              event.target.value = "";
            }}
          />
          <Button
            variant="secondary"
            aria-busy={request.pending}
            disabled={request.pending}
            onClick={() => input.current?.click()}
            className="px-4 text-[15px]"
          >
            {request.pending ? (
              <LoaderCircle className="size-[18px] animate-spin" aria-hidden />
            ) : (
              <Camera className="size-[18px]" strokeWidth={1.75} aria-hidden />
            )}
            {text.upload}
          </Button>
          {profile.avatarUrl && (
            <Button
              variant="tertiary"
              disabled={request.pending}
              onClick={() => {
                setRejected(false);
                void request.run(async () => {
                  onChange((await removeAvatar()).avatarUrl);
                });
              }}
              className="px-3 text-[15px] text-muted hover:text-foreground"
            >
              {text.remove}
            </Button>
          )}
        </div>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}
