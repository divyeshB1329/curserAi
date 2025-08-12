import axios from "axios";

// Create an axios instance with sensible defaults
const apiBaseUrl =
  typeof import !== "undefined" && typeof import.meta !== "undefined" && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL
    : process.env.REACT_APP_API_BASE_URL;

const instance = axios.create({
  baseURL: apiBaseUrl || "/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: false,
  timeout: 30000,
});

// Optional: response interceptor for consistent error shapes
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Normalize error message
    const normalizedError = new Error(
      error?.response?.data?.message || error?.message || "Request failed"
    );
    normalizedError.status = error?.response?.status;
    normalizedError.data = error?.response?.data;
    return Promise.reject(normalizedError);
  }
);

export default instance;