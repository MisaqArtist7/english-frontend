export type RoleName = "student" | "instructor" | "admin";

export interface AuthUser {
  id: number;
  fullName: string;
  phone: string;
  avatarUrl: string | null;
  freeDiscussionCredits: number;
  roles: RoleName[];
  createdAt?: string;
}

export interface RequestOtpPayload {
  phone: string;
}

export interface RequestOtpResponse {
  message: string;
  expiresInSeconds: number;
  devCode?: string;
}

export interface VerifyOtpPayload {
  phone: string;
  code: string;
  fullName?: string;
}

export interface VerifyOtpResponse {
  accessToken: string;
  isNewUser: boolean;
  user: AuthUser;
}
