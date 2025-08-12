import axios from "axios";

const isBrowser = typeof window !== "undefined";

const getBaseUrl = () => {
  const viteUrl =
    typeof import !== "undefined" && typeof import.meta !== "undefined"
      ? import.meta.env?.VITE_API_BASE_URL
      : undefined;
  const craUrl = typeof process !== "undefined" ? process.env.REACT_APP_API_BASE_URL : undefined;
  const url = viteUrl || craUrl || "http://localhost:5000/api";
  if (typeof import !== "undefined" && typeof import.meta !== "undefined" && import.meta.env?.DEV) {
    console.log("API Base URL:", url);
  }
  return url;
};

const instance = axios.create({
  baseURL: getBaseUrl(),
  timeout: 30000,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Add token to every request (avoid stale token at instance creation time)
instance.interceptors.request.use(
  (config) => {
    if (isBrowser) {
      const token = window.localStorage.getItem("token");
      if (typeof import !== "undefined" && typeof import.meta !== "undefined" && import.meta.env?.DEV) {
        console.log("Axios request - URL:", config.url);
        console.log("Axios request - Method:", config.method);
        console.log("Axios request - Token present:", !!token);
      }
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize errors and handle 401 globally
instance.interceptors.response.use(
  (response) => {
    if (typeof import !== "undefined" && typeof import.meta !== "undefined" && import.meta.env?.DEV) {
      console.log("Axios response - URL:", response.config?.url);
      console.log("Axios response - Status:", response.status);
      console.log("Axios response - Success");
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const message = error?.response?.data?.message || error?.message || "Request failed";

    if (typeof import !== "undefined" && typeof import.meta !== "undefined" && import.meta.env?.DEV) {
      console.log("Axios error - URL:", error.config?.url);
      console.log("Axios error - Status:", status);
      console.log("Axios error - Message:", message);
    }

    if (status === 401 && isBrowser) {
      window.localStorage.removeItem("token");
      window.localStorage.removeItem("user");
      window.location.href = "/login";
    }

    error.message = message;
    error.status = status;
    error.data = error?.response?.data;

    console.error("API Error:", {
      status,
      message,
      data: error?.response?.data,
    });

    return Promise.reject(error);
  }
);

export default instance;