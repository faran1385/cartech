"use client";

import { useImperativeHandle, useState, type Ref } from "react";
import { useRenderCount } from "@/components/dev/render-meter";
import { OtpInput } from "./otp-input";

export type CodeHandle = {
  /** What has been typed so far. */
  read: () => string;
  clear: () => void;
};

type Props = {
  ref?: Ref<CodeHandle>;
  label: string;
  invalid?: boolean;
  describedBy?: string;
  /** Told that the code changed, so old errors can be cleared. */
  onChange: () => void;
};

/**
 * The code boxes. The code is held here and read when the form is sent, so
 * typing a digit renders these boxes and nothing else.
 */
export function OtpCodeField({
  ref,
  label,
  invalid,
  describedBy,
  onChange,
}: Props) {
  useRenderCount("Otp code field");
  const [code, setCode] = useState("");

  useImperativeHandle(
    ref,
    () => ({ read: () => code, clear: () => setCode("") }),
    [code],
  );

  return (
    <OtpInput
      label={label}
      value={code}
      onChange={(next) => {
        setCode(next);
        onChange();
      }}
      invalid={invalid}
      describedBy={describedBy}
    />
  );
}
