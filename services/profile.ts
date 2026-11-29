import { api } from "@/lib/api";
import type { OtpSentResponse } from "@/types/auth";
import type {
  AvatarResponse,
  ContactCodeRequest,
  ContactVerifyRequest,
  ContactVerifyResponse,
  PasswordChangeRequest,
  ProfileUpdate,
} from "@/types/profile";

// Client-side service. Components call this, never axios directly.
export async function updateProfile(changes: ProfileUpdate) {
  const { data } = await api.patch<ProfileUpdate>("/profile", changes);
  return data;
}

export async function uploadAvatar(file: File) {
  const form = new FormData();
  form.append("avatar", file);
  const { data } = await api.post<AvatarResponse>("/profile/avatar", form);
  return data;
}

export async function removeAvatar() {
  const { data } = await api.delete<AvatarResponse>("/profile/avatar");
  return data;
}

export async function requestContactCode(body: ContactCodeRequest) {
  const { data } = await api.post<OtpSentResponse>("/profile/contact", body);
  return data;
}

export async function verifyContact(body: ContactVerifyRequest) {
  const { data } = await api.post<ContactVerifyResponse>(
    "/profile/contact/verify",
    body,
  );
  return data;
}

export async function changePassword(body: PasswordChangeRequest) {
  const { data } = await api.post<{ ok: true }>("/profile/password", body);
  return data;
}
