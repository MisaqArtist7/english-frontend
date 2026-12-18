import type { RoleName } from "../types/auth.types";

export function getPrimaryRole(roles: RoleName[] | undefined): RoleName {
  if (!roles || roles.length === 0) return "student";
  if (roles.includes("admin")) return "admin";
  if (roles.includes("instructor")) return "instructor";
  return "student";
}

export function getDefaultPanelPath(roles: RoleName[] | undefined): string {
  const primary = getPrimaryRole(roles);
  if (primary === "admin") return "/panel/admin";
  if (primary === "instructor") return "/panel/instructor";
  return "/panel/student";
}

export function isAllowedPanelPath(
  pathname: string,
  roles: RoleName[] | undefined,
): boolean {
  if (pathname === "/panel") return true;
  const defaultPath = getDefaultPanelPath(roles);
  return pathname === defaultPath || pathname.startsWith(`${defaultPath}/`);
}

export function hasRole(
  roles: RoleName[] | undefined,
  role: RoleName,
): boolean {
  return Boolean(roles?.includes(role));
}
