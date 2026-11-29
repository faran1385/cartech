"use client";

import { useState, type FormEvent } from "react";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { useSubmit } from "@/hooks/use-submit";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { cleanPostalCode, isPostalCode } from "@/lib/profile/validation";
import { updateProfile } from "@/services/profile";
import type { Profile, ProfileUpdate } from "@/types/profile";
import { SaveRow } from "./save-row";

type Props = {
  profile: Profile;
  onSaved: (changes: ProfileUpdate) => void;
  text: ProfileContent["account"];
  errors: AuthContent["errors"];
};

export function BillingForm({ profile, onSaved, text, errors }: Props) {
  const t = text.billing;
  const [address, setAddress] = useState(profile.address ?? "");
  const [postalCode, setPostalCode] = useState(profile.postalCode ?? "");
  const [invalid, setInvalid] = useState(false);
  const [saved, setSaved] = useState(false);
  const request = useSubmit();

  function edited() {
    setInvalid(false);
    setSaved(false);
    request.clear();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const code = cleanPostalCode(postalCode);
    if (!isPostalCode(code)) return setInvalid(true);
    void request.run(async () => {
      const changes = await updateProfile({ address, postalCode: code });
      setAddress(changes.address ?? "");
      setPostalCode(changes.postalCode ?? "");
      onSaved(changes);
      setSaved(true);
    });
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <TextArea
        name="address"
        autoComplete="street-address"
        label={t.address}
        placeholder={t.addressPlaceholder}
        value={address}
        onChange={(event) => {
          setAddress(event.target.value);
          edited();
        }}
      />
      <div className="md:max-w-[280px]">
        <TextField
          name="postalCode"
          autoComplete="postal-code"
          inputMode="numeric"
          label={t.postalCode}
          placeholder={t.postalCode}
          value={postalCode}
          onChange={(event) => {
            setPostalCode(event.target.value);
            edited();
          }}
          error={invalid && t.postalCodeInvalid}
        />
      </div>
      <SaveRow
        label={text.save}
        pending={request.pending}
        saved={saved}
        savedText={text.saved}
        error={request.failure ? errors.generic : undefined}
      />
    </form>
  );
}
