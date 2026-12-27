import type { ActiveRole } from "../api/auth.storage";

const VALID_ROLES: ActiveRole[] = [
  "Admin",
  "SuperAdmin",
  "Seller",
  "Customer",
  "DeliveryDriver",
  "StoreManager",
];

/**
 * Decodes the role claims from a JWT access token.
 * Single source of truth — previously duplicated in AuthContext and LoginPage.
 */
export function getRolesFromToken(token: string): ActiveRole[] {
  try {
    const payload = token.split(".")[1];
    if (!payload) return [];

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")),
    );

    const roleClaim =
      claims.role ??
      claims.roles ??
      claims["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

    const roles: string[] = Array.isArray(roleClaim)
      ? roleClaim
      : typeof roleClaim === "string"
        ? [roleClaim]
        : [];

    return roles.filter((role): role is ActiveRole => VALID_ROLES.includes(role as ActiveRole));
  } catch {
    return [];
  }
}
