import axios from "axios";
import { store } from "../redux/store.js";
import { logout } from "../redux/userSlice.js";

const PROD_API_URL = "https://aiwebsitebuilder-ifsc.onrender.com";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

/** Base URL for backend API requests (reads VITE_API_URL, with dev/prod fallbacks). */
export const API_URL =
  configuredApiUrl ||
  (import.meta.env.PROD
    ? PROD_API_URL
    : ["http://localhost", "8000"].join(":"));

/**
 * Normalizes Axios errors into user-safe messages without leaking server internals.
 * @param {unknown} error
 * @param {string} fallback
 */
export function getApiErrorMessage(error, fallback = "Request failed. Please try again.") {
  if (!error?.response) {
    return "Cannot reach the backend server. Please check your connection or try again shortly.";
  }
  const status = error.response.status;
  if (status >= 502 && status <= 504) {
    return "Backend service is temporarily unavailable. Please try again in a moment.";
  }
  return error.response.data?.message || fallback;
}

/** Shared Axios client with credentials, 401 session-expiry handling, and network error handling. */
export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 60000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && store.getState().user.userData) {
      store.dispatch(logout());
    }
    if (!error.response) {
      error.userMessage = getApiErrorMessage(error);
    }
    return Promise.reject(error);
  },
);
