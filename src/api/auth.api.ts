
import { apiClient } from "./client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  email: string;
  accessToken: string;
  roles: string[];
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export async function login(
  request: LoginRequest
): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>(
    "/api/auth/login",
    request
  );

  return response.data;
}

export async function refreshToken(): Promise<RefreshTokenResponse> {
  const response = await apiClient.post<RefreshTokenResponse>(
    "/api/auth/refresh"
  );

  return response.data;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetToken: string | null;
}

export async function forgotPassword(
  request: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> {
  const response = await apiClient.post<ForgotPasswordResponse>(
    "/api/auth/forgot-password",
    request
  );

  return response.data;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export async function resetPassword(
  request: ResetPasswordRequest
): Promise<void> {
  await apiClient.post("/api/auth/reset-password", request);
}

export interface RegisterRequest {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterResponse {
  userId: string;
  username: string;
  email: string;
}

export async function register(
  request: RegisterRequest
): Promise<RegisterResponse> {
  const response = await apiClient.post<RegisterResponse>(
    "/api/auth/register",
    request
  );

  return response.data;
}
export interface SetCustomerIdentityNumberRequest {
  identityNumber: string;
}

export async function setCustomerIdentityNumber(
  request: SetCustomerIdentityNumberRequest
): Promise<void> {
  await apiClient.put(
    "/api/auth/identity-number",
    request
  );
}