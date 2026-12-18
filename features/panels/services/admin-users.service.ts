import type { RoleName } from "@/features/auth";
import { apiRequest } from "@/lib/api-client";

export interface AdminUserItem {
  id: number;
  fullName: string;
  phone: string;
  avatarUrl: string | null;
  freeDiscussionCredits: number;
  isBanned: boolean;
  createdAt: string;
  roles: RoleName[];
  instructorProfile: {
    id: number;
    headline: string;
    isVerified: boolean;
  } | null;
}

export async function getAdminUsers(
  token: string,
  params?: { search?: string; role?: RoleName | "all" },
): Promise<AdminUserItem[]> {
  const query = new URLSearchParams();
  if (params?.search?.trim()) {
    query.set("search", params.search.trim());
  }
  if (params?.role && params.role !== "all") {
    query.set("role", params.role);
  }
  const qs = query.toString();
  return apiRequest<AdminUserItem[]>(`/users${qs ? `?${qs}` : ""}`, {
    token,
  });
}

export async function updateAdminUserRole(
  userId: number,
  role: RoleName,
  token: string,
): Promise<AdminUserItem> {
  return apiRequest<AdminUserItem>(`/users/${userId}/role`, {
    method: "PATCH",
    token,
    body: { role },
  });
}
