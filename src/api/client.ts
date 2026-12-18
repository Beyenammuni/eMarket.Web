
import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import {
  getAccessToken,
  saveAccessToken,
  removeAccessToken,
} from "./auth.storage";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _accessToken?: string | null;
}

interface RefreshResponse {
  accessToken: string;
}

const baseURL = import.meta.env.VITE_API_URL ?? undefined;

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate client: refresh requests must not enter apiClient interceptors.
const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();

  const retryConfig = config as RetryConfig;
  retryConfig._accessToken = token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<RefreshResponse>("/api/auth/refresh")
      .then((response) => {
        const newToken = response.data.accessToken;

        if (!newToken) {
          throw new Error("Refresh response did not contain an access token.");
        }

        saveAccessToken(newToken);

        return newToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/api/auth/login") ||
      originalRequest.url?.includes("/api/auth/refresh") ||
      originalRequest.url?.includes("/api/auth/logout")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Another request may already have refreshed the access token.
    const currentToken = getAccessToken();

    if (
      currentToken &&
      originalRequest._accessToken &&
      currentToken !== originalRequest._accessToken
    ) {
      originalRequest.headers.Authorization = `Bearer ${currentToken}`;

      return apiClient(originalRequest);
    }

    try {
      const newToken = await refreshAccessToken();

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      removeAccessToken();

      return Promise.reject(refreshError);
    }
  }
);
