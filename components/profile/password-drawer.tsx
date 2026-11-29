"use client";

import { useState, type FormEvent } from "react";
import { PasswordField } from "@/components/auth/password-field";
import { PasswordStrength } from "@/components/auth/password-strength";
import { SubmitButton } from "@/components/auth/submit-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/ui/drawer";
import { useSubmit } from "@/hooks/use-submit";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import type { AuthContent, ProfileContent } from "@/lib/i18n/server";
import { changePassword } from "@/services/profile";
import { DrawerSuccess } from "./drawer-success";

type Props = {
  username: string;
  open: boolean;
  onClose: () => void;
  text: ProfileContent["account"]["password"];
  auth: AuthContent;
};

type Problems = {
  current?: boolean;
  next?: "passwordRequired" | "passwordShort";
};

export function PasswordDrawer({ username, open, onClose, text, auth }: Props) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const [done, setDone] = useState(false);
  const save = useSubmit();

  const wrong = save.failure === "wrong_password";
  const same = save.failure === "same_password";

  function edited() {
    setProblems({});
    save.clear();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    edited();
    const found: Problems = {
      current: !current,
      next: !next
        ? "passwordRequired"
        : next.length < MIN_PASSWORD_LENGTH
          ? "passwordShort"
          : undefined,
    };
    if (found.current || found.next) return setProblems(found);
    void save.run(async () => {
      await changePassword({ currentPassword: current, newPassword: next });
      setDone(true);
    });
  }

  return (
    <Drawer label={text.change} open={open} onClose={onClose}>
      <DrawerHeader
        title={text.change}
        closeLabel={text.close}
        onClose={onClose}
      />
      <DrawerBody>
        <div className="px-3 py-3 leading-[normal]">
          {done ? (
            <DrawerSuccess message={text.done}>
              <Button onClick={onClose} className="h-[52px] w-full font-bold">
                {text.finish}
              </Button>
            </DrawerSuccess>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-5">
              {save.failure && !wrong && !same && (
                <Alert>{auth.errors.generic}</Alert>
              )}
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                readOnly
                hidden
              />
              <PasswordField
                name="currentPassword"
                autoComplete="current-password"
                label={text.current}
                placeholder={text.currentPlaceholder}
                value={current}
                onChange={(event) => {
                  setCurrent(event.target.value);
                  edited();
                }}
                error={
                  problems.current ? text.currentRequired : wrong && text.wrong
                }
                text={auth.fields}
              />
              <div className="flex flex-col gap-2">
                <PasswordField
                  name="newPassword"
                  autoComplete="new-password"
                  label={auth.fields.newPassword}
                  placeholder={auth.fields.newPasswordPlaceholder}
                  value={next}
                  onChange={(event) => {
                    setNext(event.target.value);
                    edited();
                  }}
                  error={
                    problems.next
                      ? auth.errors[problems.next]
                      : same && text.same
                  }
                  text={auth.fields}
                />
                <PasswordStrength password={next} text={auth.strength} />
              </div>
              <SubmitButton pending={save.pending}>{text.submit}</SubmitButton>
            </form>
          )}
        </div>
      </DrawerBody>
    </Drawer>
  );
}
