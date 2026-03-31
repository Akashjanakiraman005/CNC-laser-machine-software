import axios from "axios";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").trim();

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error?.response?.data?.message;
    if (serverMessage) {
      return Promise.reject(new Error(serverMessage));
    }

    if (error?.code === "ECONNABORTED") {
      return Promise.reject(new Error("Request timed out. Please try again."));
    }

    if (error?.message === "Network Error") {
      return Promise.reject(
        new Error("Cannot reach backend API. Please make sure backend server is running.")
      );
    }

    return Promise.reject(new Error(error?.message || "Request failed"));
  }
);

export default api;
