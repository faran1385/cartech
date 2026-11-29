"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { TextField } from "@/components/ui/text-field";
import { useSubmit } from "@/hooks/use-submit";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { updateProfile } from "@/services/profile";
import type { Profile, ProfileUpdate } from "@/types/profile";
import { SaveRow } from "./save-row";

type Props = {
  profile: Profile;
  onSaved: (changes: ProfileUpdate) => void;
  /** True when "Complete profile" brought the person here. */
  focusName: boolean;
  onNameFocused: () => void;
  text: ProfileContent["account"];
  errors: AuthContent["errors"];
};

export function PersonalInfoForm({
  profile,
  onSaved,
  focusName,
  onNameFocused,
  text,
  errors,
}: Props) {
  const t = text.personal;
  const [firstName, setFirstName] = useState(profile.firstName ?? "");
  const [lastName, setLastName] = useState(profile.lastName ?? "");
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState(false);
  const request = useSubmit();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!focusName) return;
    // The first name that is still empty.
    const inputs = [...(form.current?.querySelectorAll("input") ?? [])];
    const input = inputs.find((field) => !field.value) ?? inputs[0];
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
    onNameFocused();
  }, [focusName, onNameFocused]);

  function edit(set: (value: string) => void) {
    return (value: string) => {
      set(value);
      setSaved(false);
      request.clear();
    };
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    setSaved(false);
    if (!firstName.trim() || !lastName.trim()) return;
    void request.run(async () => {
      const changes = await updateProfile({ firstName, lastName });
      setFirstName(changes.firstName ?? "");
      setLastName(changes.lastName ?? "");
      onSaved(changes);
      setSaved(true);
    });
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-5"
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <TextField
          name="firstName"
          autoComplete="given-name"
          label={t.firstName}
          placeholder={t.firstName}
          value={firstName}
          onChange={(event) => edit(setFirstName)(event.target.value)}
          error={checked && !firstName.trim() && t.firstNameRequired}
        />
        <TextField
          name="lastName"
          autoComplete="family-name"
          label={t.lastName}
          placeholder={t.lastName}
          value={lastName}
          onChange={(event) => edit(setLastName)(event.target.value)}
          error={checked && !lastName.trim() && t.lastNameRequired}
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
