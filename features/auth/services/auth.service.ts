import { apiRequest } from "@/lib/api-client";
import type {
  AuthUser,
  RequestOtpPayload,
  RequestOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from "../types/auth.types";

export async function requestOtp(
  payload: RequestOtpPayload,
): Promise<RequestOtpResponse> {
  return apiRequest<RequestOtpResponse>("/auth/request-otp", {
    method: "POST",
    body: payload,
  });
}

export async function verifyOtp(
  payload: VerifyOtpPayload,
): Promise<VerifyOtpResponse> {
  return apiRequest<VerifyOtpResponse>("/auth/verify-otp", {
    method: "POST",
    body: payload,
  });
}

export async function getMe(token: string): Promise<AuthUser> {
  return apiRequest<AuthUser>("/auth/me", {
    method: "GET",
    token,
  });
}
