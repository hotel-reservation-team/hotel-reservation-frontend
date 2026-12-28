// import axios from "axios";

// const api=axios.create({
//   baseURL: "https://hotel-room-reservation-system-laravel.onrender.com/api", // Replace with your API base URL
//   headers:{
//     Accept:'application/json',
//     "Content-Type": "application/json",
//   }
// });
// export default api;
import axios from "axios";

const DEFAULT_API_BASE_URL =
  "https://hotel-room-reservation-system-laravel.onrender.com/api";

// Use Vite's proxy during local development to avoid browser CORS issues.
// Production uses VITE_API_BASE_URL (falling back to the configured backend URL).
const baseURL = import.meta.env.DEV
  ? "/api"
  : import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;


const api = axios.create({
  baseURL,
  timeout: 60000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use((response) => {
  // Backend may return JSON with text/html content-type and leading whitespace
  if (typeof response.data === "string") {
    const trimmed = response.data.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        response.data = JSON.parse(trimmed);
      } catch {
        // Keep original payload if it is not valid JSON
      }
    }
  }
  return response;
});

export default api;
