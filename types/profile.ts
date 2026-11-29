import type { Identifier } from "./auth";
import type { CourseArtworkName } from "./course";

/** A phone number (E.164) or email address on the account. */
export type Contact = { value: string; verified: boolean };

export type Profile = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  phone: Contact | null;
  email: Contact | null;
  /** Used for billing and shipping. */
  address: string | null;
  postalCode: string | null;
};

export type EnrolledCourse = {
  id: string;
  slug: string;
  title: string;
  artwork: CourseArtworkName;
  lessonsCount: number;
  /** Lessons watched to the end. */
  watchedCount: number;
};

export type Certificate = {
  id: string;
  courseId: string;
  courseTitle: string;
  /** ISO date, "2026-11-12". */
  issuedAt: string;
};

export type ProfileResponse = {
  profile: Profile;
  courses: EnrolledCourse[];
  certificates: Certificate[];
};

/** Fields the person edits in forms. A save sends only its own section. */
export type ProfileUpdate = Partial<
  Pick<Profile, "firstName" | "lastName" | "address" | "postalCode">
>;

export type AvatarResponse = Pick<Profile, "avatarUrl">;

export type ContactCodeRequest = { identifier: Identifier };

export type ContactVerifyRequest = ContactCodeRequest & { code: string };

export type ContactVerifyResponse = Identifier & { contact: Contact };

export type PasswordChangeRequest = {
  currentPassword: string;
  newPassword: string;
};

/** The `message` of a failed profile request. */
export type ProfileErrorCode =
  | "invalid_request"
  | "contact_taken"
  | "invalid_code"
  | "wrong_password"
  | "same_password"
  | "invalid_image";
