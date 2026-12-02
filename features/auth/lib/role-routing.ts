import type { RoleName } from "../types/auth.types";

export function getDefaultPanelPath(roles: RoleName[] | undefined): string {
  if (!roles || roles.length === 0) return "/panel/student";
  if (roles.includes("admin")) return "/panel/admin";
  if (roles.includes("instructor")) return "/panel/instructor";
  return "/panel/student";
}

export function hasRole(
  roles: RoleName[] | undefined,
  role: RoleName,
): boolean {
  return Boolean(roles?.includes(role));
}
