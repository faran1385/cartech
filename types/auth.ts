import type { AuthUser } from "./user";

/** An account is identified by a phone number or an email address. */
export type AuthMethod = "phone" | "email";

export type Identifier = {
  method: AuthMethod;
  /** E.164 for phones ("+989123456789"), the address for email. */
  value: string;
};

export type OtpPurpose = "signup" | "reset";

export type LoginRequest = {
  identifier: Identifier;
  password: string;
  remember: boolean;
};

export type SignupRequest = { identifier: Identifier; password: string };

export type OtpRequest = { identifier: Identifier; purpose: OtpPurpose };

export type OtpVerifyRequest = OtpRequest & { code: string };

export type PasswordResetRequest = { resetToken: string; password: string };

export type SessionResponse = { user: AuthUser };

export type OtpSentResponse = {
  /** Seconds to wait before another code can be requested. */
  resendAfter: number;
};

/** A sign-up code signs the user in; a reset code unlocks the new password. */
export type OtpVerifyResponse =
  | { purpose: "signup"; user: AuthUser }
  | { purpose: "reset"; resetToken: string };

/** The `message` of a failed auth request. */
export type AuthErrorCode =
  | "invalid_request"
  | "invalid_credentials"
  | "account_exists"
  | "invalid_code"
  | "invalid_token";
