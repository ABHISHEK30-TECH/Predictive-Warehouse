import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const TOKEN_KEY = "warehouse_token"; // NEW: exported so other files can share the key
export const USER_KEY = "warehouse_user"; // NEW

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      // Invalid or expired token, deleted account, or changed role
      if (status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.location.href = "/login";
      }

      // NEW: the account was suspended (or is not approved) while the user was logged in.
      // A normal "missing permission" 403 has no such code and does NOT log the user out.
      if (status === 403 && code === "ACCOUNT_INACTIVE") {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.location.href = "/login?reason=inactive";
      }
    }
    return Promise.reject(error);
  },
);

// NEW: one helper that turns any error into a readable message (used by all new pages)
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (error.code === "ECONNABORTED")
      return "The server took too long to answer. Please try again.";
    if (!error.response)
      return "Cannot reach the server. Check your connection and try again.";
  }
  return fallback;
}
