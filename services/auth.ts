import { api } from "@/lib/api";
import type {
  LoginRequest,
  OtpRequest,
  OtpSentResponse,
  OtpVerifyRequest,
  OtpVerifyResponse,
  PasswordResetRequest,
  SessionResponse,
  SignupRequest,
} from "@/types/auth";

// Client-side service. Components call this, never axios directly.
async function post<T>(path: string, body?: unknown): Promise<T> {
  const { data } = await api.post<T>(`/auth${path}`, body);
  return data;
}

export const login = (body: LoginRequest) =>
  post<SessionResponse>("/login", body);

export const signInWithGoogle = () => post<SessionResponse>("/google");

export const signup = (body: SignupRequest) =>
  post<OtpSentResponse>("/signup", body);

export const resendCode = (body: OtpRequest) =>
  post<OtpSentResponse>("/otp/resend", body);

export const verifyCode = (body: OtpVerifyRequest) =>
  post<OtpVerifyResponse>("/otp/verify", body);

export const requestPasswordReset = (body: OtpRequest) =>
  post<OtpSentResponse>("/password/forgot", body);

export const resetPassword = (body: PasswordResetRequest) =>
  post<{ ok: true }>("/password/reset", body);

export const logout = () => post<{ ok: true }>("/logout");
