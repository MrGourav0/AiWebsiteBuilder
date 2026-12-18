import axios from "axios";
import { store } from "../redux/store.js";
import { logout } from "../redux/userSlice.js";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

/** Base URL for backend API requests (uses VITE_API_URL in all environments). */
export const API_URL =
  configuredApiUrl ||
  (import.meta.env.DEV ? ["http://localhost", "8000"].join(":") : "");

if (!API_URL) {
  console.error("VITE_API_URL is not configured for production.");
}

/** Shared Axios client with credentials and 401 session-expiry handling. */
export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && store.getState().user.userData) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  },
);
