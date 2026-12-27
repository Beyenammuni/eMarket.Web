const ACCESS_TOKEN_KEY = "eMarket_access_token";
const ACTIVE_ROLE_KEY = "eMarket_active_role";
const USER_ID_KEY = "eMarket_user_id";

export type ActiveRole =
  | "Customer"
  | "Seller"
  | "Admin"
  | "SuperAdmin"
  | "DeliveryDriver"
  | "StoreManager";

const VALID_ROLES: ActiveRole[] = [
  "Customer",
  "Seller",
  "Admin",
  "SuperAdmin",
  "DeliveryDriver",
  "StoreManager",
];

export function saveAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function removeAccessToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function saveActiveRole(role: ActiveRole): void {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
}

export function getActiveRole(): ActiveRole | null {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY);

  if (role && VALID_ROLES.includes(role as ActiveRole)) {
    return role as ActiveRole;
  }

  return null;
}

export function removeActiveRole(): void {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
}

export function saveUserId(userId: string): void {
  localStorage.setItem(USER_ID_KEY, userId);
}

export function getUserId(): string | null {
  const storedUserId = localStorage.getItem(USER_ID_KEY);
  if (storedUserId) return storedUserId;

  const token = getAccessToken();
  const payload = token?.split(".")[1];
  if (!payload) return null;

  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="))
    ) as Record<string, unknown>;

    const userId =
      claims.sub ??
      claims.nameid ??
      claims["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

    return typeof userId === "string" && userId.length > 0 ? userId : null;
  } catch {
    return null;
  }
}

export function removeUserId(): void {
  localStorage.removeItem(USER_ID_KEY);
}
