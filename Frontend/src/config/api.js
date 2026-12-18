import axios from "axios";
import { store } from "../redux/store.js";
import { logout } from "../redux/userSlice.js";

/** Base URL for backend API requests, configurable via VITE_API_URL. */
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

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
