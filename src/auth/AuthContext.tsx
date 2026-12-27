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
import { getRolesFromToken } from "./token-roles";

interface AuthContextValue {
  isAuthenticated: boolean;
  role: string | null;
  login: (token: string, activeRole?: ActiveRole) => void;
login: (token: string, activeRole?: ActiveRole, assignedRoles?: ActiveRole[]) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!getAccessToken());

  const [role, setRole] = useState<string | null>(() => {
    const token = getAccessToken();
    return token ? getActiveRole() ?? getRolesFromToken(token)[0] ?? null : null;
  });

  function login(token: string, activeRole?: ActiveRole) {
    saveAccessToken(token);

    const roles = getRolesFromToken(token);
    const selectedRole =
      activeRole && roles.includes(activeRole) ? activeRole : roles[0] ?? null;
function login(
  token: string,
  activeRole?: ActiveRole,
  assignedRoles?: ActiveRole[]
) {
  saveAccessToken(token);

  const roles = assignedRoles?.length
    ? assignedRoles
    : getRolesFromToken(token);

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
      console.error("Logout API error:", error);
    } finally {
      removeAccessToken();
      removeActiveRole();
      removeUserId();
      setRole(null);
      setIsAuthenticated(false);
    }
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, role, login, logout }}>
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
