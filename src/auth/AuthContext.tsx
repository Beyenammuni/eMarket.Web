import { createContext, useContext, useState } from "react";
import {
  getAccessToken,
  saveAccessToken,
  removeAccessToken,
  removeUserId,
  getActiveRole,
  saveActiveRole,
  removeActiveRole,
  type ActiveRole,
} from "../api/auth.storage";
import { apiClient } from "../api/client";

interface AuthContextValue {
  isAuthenticated: boolean;
  role: string | null;
login: (token: string, activeRole?: ActiveRole, assignedRoles?: ActiveRole[]) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getRolesFromToken(token: string): ActiveRole[] {
  try {
    const payload = token.split(".")[1];
    if (!payload) return [];

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const claims = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="))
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

    const validRoles: ActiveRole[] = [
      "Admin", "SuperAdmin", "Seller",
      "Customer", "DeliveryDriver", "StoreManager",
    ];

    return roles.filter(
      (role): role is ActiveRole =>
        validRoles.includes(role as ActiveRole)
    );
  } catch {
    return [];
  }
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!getAccessToken()
  );

  const [role, setRole] = useState<string | null>(() => {
  const token = getAccessToken();
  return token
    ? getActiveRole() ?? getRolesFromToken(token)[0] ?? null
    : null;
});

function login(
  token: string,
  activeRole?: ActiveRole,
  assignedRoles?: ActiveRole[]
) {
  saveAccessToken(token);

  const roles = assignedRoles?.length
    ? assignedRoles
    : getRolesFromToken(token);

  const selectedRole =
    activeRole && roles.includes(activeRole)
      ? activeRole
      : roles[0] ?? null;

  if (selectedRole) {
    saveActiveRole(selectedRole);
    setRole(selectedRole);
  } else {
    removeActiveRole();
    setRole(null);
  }

  setIsAuthenticated(true);
}

  async function logout() {
    try {
      await apiClient.post("/api/auth/logout");
    } catch (error) {
      console.error("LOGOUT API ERROR:", error);
    } finally {
      removeAccessToken();
      removeActiveRole();
      removeUserId();
      setRole(null);
      setIsAuthenticated(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, role, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
