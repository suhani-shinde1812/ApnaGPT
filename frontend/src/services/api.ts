
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR
// Automatically attaches JWT to protected API requests.
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR
// Handles expired or invalid JWT tokens.
api.interceptors.response.use(
  (response) => {
    // Return successful API responses normally.
    return response;
  },
  (error) => {
    const status = error.response?.status;

    const requestUrl = error.config?.url ?? "";

    // Do not redirect when login credentials are incorrect.
    const isLoginRequest = requestUrl.includes("/auth/login");

    if (status === 401 && !isLoginRequest) {
      // Remove expired or invalid token.
      sessionStorage.removeItem("access_token");

      // Redirect user to login.
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
